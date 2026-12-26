const NOTICE_TIME = 3500

let timer: ReturnType<typeof setTimeout> | undefined

/** The short message shown at the bottom of the admin page after a change. */
export function useAdminNotice() {
  const notice = useState('admin-notice', () => '')

  function showNotice(message: string) {
    clearTimeout(timer)
    notice.value = message
    timer = setTimeout(() => (notice.value = ''), NOTICE_TIME)
  }

  return { notice, showNotice }
}
