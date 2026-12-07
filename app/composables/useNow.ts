// One clock for every component: the server value is reused during hydration,
// then refreshed with the visitor's clock
export function useNow() {
  const now = useState('now', () => Date.now())
  onMounted(() => {
    now.value = Date.now()
  })
  return now
}
