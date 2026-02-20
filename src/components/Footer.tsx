import { Link } from "react-router-dom";
import { Instagram, Facebook, Mail, Phone } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-primary border-t border-primary-foreground/10">
      <div className="container py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-1">
            <span className="text-xl font-display font-bold text-primary-foreground">
              Cota<span className="text-accent">Share</span>
            </span>
            <p className="mt-3 text-sm text-primary-foreground/60 leading-relaxed">
              O marketplace mais seguro para multipropriedade imobiliária no Brasil.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-primary-foreground mb-4 text-sm">Plataforma</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li><Link to="/" className="hover:text-accent transition-colors">Alugar Semana</Link></li>
              <li><Link to="/" className="hover:text-accent transition-colors">Comprar Cota</Link></li>
              <li><Link to="/" className="hover:text-accent transition-colors">Anunciar</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-primary-foreground mb-4 text-sm">Suporte</h4>
            <ul className="space-y-2 text-sm text-primary-foreground/60">
              <li><Link to="/" className="hover:text-accent transition-colors">Central de Ajuda</Link></li>
              <li><Link to="/" className="hover:text-accent transition-colors">Termos de Uso</Link></li>
              <li><Link to="/" className="hover:text-accent transition-colors">Privacidade</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-primary-foreground mb-4 text-sm">Contato</h4>
            <div className="flex gap-3">
              {[Instagram, Facebook, Mail, Phone].map((Icon, i) => (
                <a key={i} href="#" className="w-9 h-9 rounded-full bg-primary-foreground/10 flex items-center justify-center text-primary-foreground/60 hover:bg-accent hover:text-accent-foreground transition-colors">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-primary-foreground/10 text-center text-xs text-primary-foreground/40">
          © 2026 CotaShare. Todos os direitos reservados.
        </div>
      </div>
    </footer>
  );
};

export default Footer;
