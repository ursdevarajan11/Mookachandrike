import { useState } from 'react'
import { Download, ExternalLink, Paperclip } from 'lucide-react'
import { formatAttachmentSize, getWritingAttachment } from '../../lib/writingAttachmentStore'

function getExternalUrl(value) {
  try {
    const url = new URL(value)
    return ['http:', 'https:'].includes(url.protocol) ? url.href : null
  } catch {
    return null
  }
}

export default function WritingAttachments({ attachments = [] }) {
  const [error, setError] = useState('')
  if (!attachments.length) return null

  const download = async (attachment) => {
    try {
      const blob = await getWritingAttachment(attachment.id)
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = attachment.name
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
      setError('')
    } catch (downloadError) {
      setError(downloadError.message || 'ಲಗತ್ತನ್ನು ತೆರೆಯಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ.')
    }
  }

  return <div className="writing-attachments">
    <h3><Paperclip size={15} /> ಲಗತ್ತುಗಳು</h3>
    <ul>
      {attachments.map((attachment) => {
        const externalUrl = attachment.kind === 'link' ? getExternalUrl(attachment.url) : null
        return <li key={attachment.id}>
          {attachment.kind === 'link'
            ? externalUrl
              ? <a href={externalUrl} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} />{attachment.name || attachment.url}</a>
              : <span>{attachment.name || attachment.url}</span>
            : <button type="button" onClick={() => download(attachment)}><Download size={14} /><span>{attachment.name}</span><small>{formatAttachmentSize(attachment.size)}</small></button>}
        </li>
      })}
    </ul>
    {error && <p role="alert">{error}</p>}
  </div>
}
