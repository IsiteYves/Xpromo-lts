"use client";

import React, { useEffect, useRef } from 'react';
import EditorJS, { OutputData } from '@editorjs/editorjs';

// Import all tools
import Header from '@editorjs/header';
import List from '@editorjs/list';
import Paragraph from '@editorjs/paragraph';
import ImageTool from '@editorjs/image';
import Quote from '@editorjs/quote';
import Code from '@editorjs/code';
import Delimiter from '@editorjs/delimiter';
// @ts-ignore
import Embed from '@editorjs/embed';
// @ts-ignore
import LinkTool from '@editorjs/link';
// @ts-ignore
import Marker from '@editorjs/marker';
// @ts-ignore
import Table from '@editorjs/table';
// @ts-ignore
import InlineCode from '@editorjs/inline-code';

const EDITOR_HOLDER_ID = 'editorjs';

type EditorProps = {
  onChange: (data: OutputData) => void;
  initialData?: OutputData;
};

const Editor: React.FC<EditorProps> = ({ onChange, initialData }) => {
  const editorRef = useRef<EditorJS | null>(null);

  useEffect(() => {
    // Prevent re-initialization
    if (editorRef.current) {
      return;
    }

    const editor = new EditorJS({
      holder: EDITOR_HOLDER_ID,
      tools: {
        header: Header,
        linkTool: {
          class: LinkTool,
          config: {
            endpoint: '/api/link', // Your example project had this, you might need to create this API endpoint if you want link previews.
          },
        },
        image: {
          class: ImageTool,
          config: {
            uploader: {
              async uploadByFile(file: File) {
                const formData = new FormData();
                formData.append('file', file);

                const response = await fetch('/api/upload', { method: 'POST', body: formData });
                const result = await response.json();

                if (result.url) {
                  return {
                    success: 1,
                    file: {
                      url: result.url,
                    },
                  };
                } else {
                  return {
                    success: 0,
                  };
                }
              },
            },
          },
        },
        list: List,
        code: Code,
        inlineCode: InlineCode,
        table: Table,
        embed: Embed,
        quote: Quote,
        marker: Marker,
        delimiter: Delimiter,
        paragraph: Paragraph,
      },
      data: initialData,
      async onChange(api) {
        const data = await api.saver.save();
        onChange(data);
      },
      onReady: () => {
        // You can add logic here if needed, like focusing the editor.
      },
      placeholder: 'Let`s write an awesome story!',
    });

    editorRef.current = editor;

    // Cleanup function
    return () => {
      if (editorRef.current && editorRef.current.destroy) {
        editorRef.current.destroy();
        editorRef.current = null;
      }
    };
  }, [initialData, onChange]);

  return <div id={EDITOR_HOLDER_ID} className="prose max-w-full border rounded-md p-4 bg-white min-h-[500px]" />;
};

export default Editor;