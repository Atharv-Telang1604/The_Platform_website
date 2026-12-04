import { whatsappLink } from '../config/site';

export default function WhatsAppFloat() {
  return (
    <a
      href={whatsappLink()}
      className="whatsapp-float"
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
    >
      Chat with us
    </a>
  );
}
