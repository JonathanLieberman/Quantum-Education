import katex from 'katex'

// dangerouslySetInnerHTML is required here because KaTeX's renderToString() returns
// raw HTML (nested spans, SVG paths, CSS classes) that cannot be expressed as JSX.
//
// SECURITY NOTE: This is safe as long as the `math` prop comes exclusively from
// hardcoded source strings written by a developer. If this component is ever extended
// to accept user-supplied input (e.g. from a text field, URL parameter, or database),
// the `math` string MUST be sanitized first (e.g. with DOMPurify) before being passed
// to renderToString, to prevent XSS injection via crafted LaTeX payloads.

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
