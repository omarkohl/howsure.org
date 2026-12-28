import { useEffect } from 'react'
import { setPictures } from '../ui/pictures'
import { showPictures } from './pictures'
import { useLoad } from './useLoad'
import { useWhenVisible } from './useWhenVisible'

/** Shows nothing itself: all faces get their pictures from here. Without them, they have initials. */
export default function LoadPictures({ username }: { username: string }) {
  const { data, look } = useLoad('/pictures', undefined)
  useWhenVisible(look)
  useEffect(() => {
    if (data) showPictures(data.pictures, username)
  }, [data, username])
  // Nothing stays for the next user
  useEffect(() => () => setPictures(null), [])
  return null
}
