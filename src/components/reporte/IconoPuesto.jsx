import { htmlIconoPuesto } from '../../utils/iconoPuesto'

// Mismo ícono del mapa, para usarlo en leyendas y fichas
export default function IconoPuesto(props) {
  return <span className="inline-flex flex-shrink-0" dangerouslySetInnerHTML={{ __html: htmlIconoPuesto({ tam: 20, ...props }) }} />
}
