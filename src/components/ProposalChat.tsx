import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Send, Paperclip, FileText, Image, X, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

interface Message {
  id: string;
  proposal_id: string;
  sender_id: string;
  content: string;
  file_url: string | null;
  file_name: string | null;
  file_type: string | null;
  created_at: string;
}

interface ProposalChatProps {
  proposalId: string;
  otherUserName: string;
}

const ProposalChat = ({ proposalId, otherUserName }: ProposalChatProps) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [uploading, setUploading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch messages
  useEffect(() => {
    if (!proposalId) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .eq("proposal_id", proposalId)
        .order("created_at", { ascending: true });
      setMessages((data as Message[]) || []);
    };
    fetchMessages();

    // Realtime subscription
    const channel = supabase
      .channel(`chat-${proposalId}`)
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
          filter: `proposal_id=eq.${proposalId}`,
        },
        (payload) => {
          setMessages((prev) => {
            if (prev.some((m) => m.id === (payload.new as Message).id)) return prev;
            return [...prev, payload.new as Message];
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [proposalId]);

  // Auto-scroll
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (content: string, fileUrl?: string, fileName?: string, fileType?: string) => {
    if (!user || (!content.trim() && !fileUrl)) return;
    setSending(true);

    const { error } = await supabase.from("messages").insert({
      proposal_id: proposalId,
      sender_id: user.id,
      content: content.trim() || (fileName ? `📎 ${fileName}` : "Arquivo enviado"),
      file_url: fileUrl || null,
      file_name: fileName || null,
      file_type: fileType || null,
    } as any);

    if (error) {
      toast.error("Erro ao enviar mensagem");
    }
    setNewMessage("");
    setSending(false);
  };

  const handleSend = () => {
    if (!newMessage.trim()) return;
    sendMessage(newMessage);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Arquivo muito grande. Máximo 10MB.");
      return;
    }

    setUploading(true);
    const ext = file.name.split(".").pop();
    const path = `${proposalId}/${user.id}/${Date.now()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("chat-documents")
      .upload(path, file);

    if (uploadError) {
      toast.error("Erro no upload: " + uploadError.message);
      setUploading(false);
      return;
    }

    const { data: urlData } = supabase.storage
      .from("chat-documents")
      .getPublicUrl(path);

    // Since bucket is private, we use createSignedUrl
    const { data: signedData } = await supabase.storage
      .from("chat-documents")
      .createSignedUrl(path, 60 * 60 * 24 * 7); // 7 days

    const url = signedData?.signedUrl || urlData.publicUrl;

    await sendMessage("", url, file.name, file.type);
    setUploading(false);

    // Reset input
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const getFileIcon = (fileType: string | null) => {
    if (!fileType) return <FileText className="h-4 w-4" />;
    if (fileType.startsWith("image/")) return <Image className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  const isImage = (fileType: string | null) => fileType?.startsWith("image/");

  return (
    <div className="flex flex-col h-[400px] border border-border/50 rounded-lg overflow-hidden bg-background">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border/50 bg-muted/30">
        <p className="text-sm font-medium text-foreground">
          💬 Chat com {otherUserName}
        </p>
        <p className="text-xs text-muted-foreground">
          Troque documentos, contratos e informações sobre a estadia
        </p>
      </div>

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef as any}>
        <div className="space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-8">
              <FileText className="h-8 w-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-sm text-muted-foreground">Nenhuma mensagem ainda.</p>
              <p className="text-xs text-muted-foreground/70">Envie documentos ou mensagens para coordenar a estadia.</p>
            </div>
          )}

          {messages.map((msg) => {
            const isMe = msg.sender_id === user?.id;
            return (
              <div key={msg.id} className={cn("flex", isMe ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[80%] rounded-2xl px-4 py-2.5 text-sm",
                    isMe
                      ? "bg-accent text-accent-foreground rounded-br-md"
                      : "bg-muted text-foreground rounded-bl-md"
                  )}
                >
                  {/* File attachment */}
                  {msg.file_url && (
                    <div className="mb-2">
                      {isImage(msg.file_type) ? (
                        <a href={msg.file_url} target="_blank" rel="noopener noreferrer">
                          <img
                            src={msg.file_url}
                            alt={msg.file_name || "Imagem"}
                            className="max-w-full max-h-48 rounded-lg object-cover"
                          />
                        </a>
                      ) : (
                        <a
                          href={msg.file_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            "flex items-center gap-2 p-2 rounded-lg border",
                            isMe ? "border-accent-foreground/20 hover:bg-accent-foreground/10" : "border-border hover:bg-muted-foreground/10"
                          )}
                        >
                          {getFileIcon(msg.file_type)}
                          <span className="truncate text-xs font-medium">{msg.file_name || "Documento"}</span>
                          <Download className="h-3 w-3 shrink-0" />
                        </a>
                      )}
                    </div>
                  )}

                  {/* Text content (hide if it's just the auto-generated file message) */}
                  {msg.content && !(msg.file_url && msg.content.startsWith("📎")) && (
                    <p>{msg.content}</p>
                  )}

                  <p className={cn("text-[10px] mt-1", isMe ? "text-accent-foreground/60" : "text-muted-foreground")}>
                    {format(new Date(msg.created_at), "HH:mm", { locale: ptBR })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* Input */}
      <div className="border-t border-border/50 p-3 flex items-center gap-2 bg-muted/20">
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
          onChange={handleFileUpload}
        />
        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 text-muted-foreground hover:text-accent"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Paperclip className="h-4 w-4" />}
        </Button>

        <Input
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Digite uma mensagem..."
          className="flex-1 bg-background border-border/50"
          disabled={sending}
        />

        <Button
          variant="ghost"
          size="icon"
          className="shrink-0 text-accent hover:text-accent/80"
          onClick={handleSend}
          disabled={sending || !newMessage.trim()}
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default ProposalChat;
