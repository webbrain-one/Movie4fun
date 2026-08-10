function Discover() {
  return <p>Discover</p>
}

export default Discover
import { useState, useEffect, useRef, useCallback } from 'react'
import client from '../services/client'
import Spinner from '../ui/Spinner'
import Poster from '../components/poster'
import { mediaProperty } from '../utils/interface'
import styled from 'styled-components'

const DiscoverContainer = styled.div`
  padding: 4rem;
  background: black;
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 100vh;
  @media (max-width: 768px) {
    padding: 2rem;
  }
`

function Discover() {
  const [movies, setMovies] = useState<mediaProperty[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const observer = useRef<IntersectionObserver>()

  const loadMoreMovies = useCallback(async () => {
    if (isLoading) return
    setIsLoading(true)
    try {
      const { data } = await client.get(`discover/movie?sort_by=popularity.desc&page=${page}`)
      if (data.results.length === 0) {
        setHasMore(false)
      } else {
        setMovies((prev) => [...prev, ...data.results])
        setPage((prev) => prev + 1)
      }
    } catch (error) {
      console.error('Error fetching discover movies:', error)
    } finally {
      setIsLoading(false)
    }
  }, [page, isLoading])

  const lastMovieElementRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isLoading) return
      if (observer.current) observer.current.disconnect()
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          loadMoreMovies()
        }
      })
      if (node) observer.current.observe(node)
    },
    [isLoading, hasMore, loadMoreMovies]
  )

  useEffect(() => {
    loadMoreMovies()
  }, [])

  return (
    <DiscoverContainer>
      <Poster movies={movies} header="Discover Movies" detail={true} HeadLine={true} />
      {hasMore && (
        <div ref={lastMovieElementRef} style={{ height: '10px' }}>
          {isLoading && <Spinner />}
        </div>
      )}
    </DiscoverContainer>
  )
}

export default Discover
