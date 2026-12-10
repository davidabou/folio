export function useNow() {
  const now = useState('now', () => Date.now())

  onMounted(() => {
    now.value = Date.now()
  })

  return now
}
