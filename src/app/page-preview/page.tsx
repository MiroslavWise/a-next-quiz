import { Suspense } from "react"

import PreviewClient from "./preview-client"

export default function PagePreview() {
  return (
    <Suspense fallback={null}>
      <PreviewClient />
    </Suspense>
  )
}
