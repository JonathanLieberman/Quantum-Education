import katex from 'katex'

export function BlockMath({ math }) {
  const html = katex.renderToString(math, {
    displayMode: true,
    throwOnError: false,
  })
  return <div className="math-block" dangerouslySetInnerHTML={{ __html: html }} />
}

export function InlineMath({ math }) {
  const html = katex.renderToString(math, {
    displayMode: false,
    throwOnError: false,
  })
  return <span dangerouslySetInnerHTML={{ __html: html }} />
}
