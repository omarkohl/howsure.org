import type { ResultOf } from './api'
import { setPictures, YOU } from '../ui/pictures'
import { account } from './table/people'

export type PictureList = ResultOf<'/pictures', 'get'>['pictures']

/** Shows them on all faces. */
export function showPictures(list: PictureList, username: string): void {
  setPictures(
    Object.fromEntries(
      list.map(p => [
        p.username === username ? YOU : account(p.username).key,
        `/api/pictures/${p.id}`,
      ])
    )
  )
}

/** As wide as the server takes it. More would not be seen on any face */
const SIDE = 256
/** In characters of base64: the server takes 64 kB */
const MOST = 50_000

/** The middle of a picture, small, as base64. Throws if the browser cannot read the file. */
export async function smallPicture(file: Blob): Promise<string> {
  const picture = await createImageBitmap(file) // turned as the camera says
  const side = Math.min(picture.width, picture.height)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = SIDE
  const context = canvas.getContext('2d')!
  // A JPEG has no transparent parts: they would be black
  context.fillStyle = '#fff'
  context.fillRect(0, 0, SIDE, SIDE)
  context.imageSmoothingQuality = 'high'
  const [x, y] = [(picture.width - side) / 2, (picture.height - side) / 2]
  context.drawImage(picture, x, y, side, side, 0, 0, SIDE, SIDE)
  picture.close()
  let small = ''
  for (const quality of [0.9, 0.75, 0.5, 0.3]) {
    small = canvas.toDataURL('image/jpeg', quality).split(',')[1]
    if (small.length <= MOST) break
  }
  return small
}
