import { htmlIconoPuesto } from '../../utils/iconoPuesto'

// El mismo ícono del mapa, para la leyenda y las fichas. El HTML se genera en
// utils/iconoPuesto.js a partir de valores internos, no de texto capturado.
export default function IconoPuesto(props) {
  return <span className="inline-flex flex-shrink-0" dangerouslySetInnerHTML={{ __html: htmlIconoPuesto({ tam: 20, ...props }) }} />
}
