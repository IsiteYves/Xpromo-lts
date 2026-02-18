'use client'

function CustomImageRenderer({ data }: any) {
  const src = data.file.url

  return (
    <div className='w-full min-h-[15rem] flex items-center justify-center'>
      <img alt='image' className='object-contain max-w-full max-h-[600px]' src={src} loading="lazy" decoding="async" />
    </div>
  )
}

export default CustomImageRenderer