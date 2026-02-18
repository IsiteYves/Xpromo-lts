// File: components/Blog/BlogRenderer.tsx
'use client'

import CustomCodeRenderer from '@/components/renderers/CustomCodeRenderer'
import CustomImageRenderer from '@/components/renderers/CustomImageRenderer'
import { FC } from 'react'
import dynamic from 'next/dynamic'

const Output = dynamic(
  async () => (await import('editorjs-react-renderer')).default,
  { ssr: false }
)

interface EditorOutputProps {
  content: any
}

// We only need to define renderers for custom components.
// Paragraphs, headers, etc., will be handled by Tailwind's `prose` class.
const renderers = {
  image: CustomImageRenderer,
  code: CustomCodeRenderer,
}

const BlogRenderer: FC<EditorOutputProps> = ({ content }) => {
  return (
    <Output
      renderers={renderers}
      data={content}
    />
  )
}

export default BlogRenderer