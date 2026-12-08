const weddingPhotos = [
  { src: '/services-weddings.jpg', alt: 'Wedding rings, vow books, bridal shoes, and colorful flowers arranged on lace', label: 'The details of the day' },
  { src: '/gallery-events/wedding-bouquet.jpg', alt: 'A bride holding a warm orange and pink floral bouquet', label: 'A bouquet to remember' },
  { src: '/gallery-events/wedding-vow-books.jpg', alt: 'His and hers vow books and a wedding ring beside pink and yellow flowers', label: 'Words worth keeping' },
  { src: '/gallery-events/wedding-ivory-table.jpg', alt: 'Ivory flowers and a numbered place card on a warmly lit reception table', label: 'An intimate reception' },
  { src: '/gallery-events/wedding-blush-table.jpg', alt: 'Blush pink flowers and slender candles along a wedding reception table', label: 'A table in bloom' },
  { src: '/gallery-events/wedding-red-backdrop.jpg', alt: 'A red Chinese wedding backdrop decorated with flowers and balloons', label: 'A celebration of tradition' },
  { src: '/gallery-events/wedding-toast.jpg', alt: 'Two champagne glasses with yellow ribbons beside a white wedding cake', label: 'Ready for the toast' },
]

function galleryVideos(category, clips, { previews = false } = {}) {
  return clips.map(({ name, label, alt, width, height }) => {
    const path = `/gallery-events/${category}/${name}`
    return {
      src: `${path}.jpg`,
      video: `${path}.mp4`,
      preview: previews ? `${path}-preview.mp4` : undefined,
      thumbnail: { src: `${path}-thumb.jpg`, width, height },
      label,
      alt,
    }
  })
}

const partyVideos = galleryVideos('private-parties', [
  { name: 'pink-100-days', label: 'Pink 100 Days celebration', alt: 'Pink and white balloons surround a floral 100 Days backdrop', width: 293, height: 391 },
  { name: 'purple-birthday-dinner', label: 'Purple birthday dinner', alt: 'Purple flowers and balloons frame a glowing birthday sign and candlelit table', width: 293, height: 391 },
  { name: 'white-balloon-staircase', label: 'White balloon staircase', alt: 'A staircase dressed in white and clear balloons and white flowers', width: 293, height: 391 },
  { name: 'blue-balloon-welcome', label: 'Blue balloon welcome', alt: 'Light blue balloons frame a sign at a sunlit entrance', width: 293, height: 391 },
  { name: 'pink-birthday-balloons', label: 'Pink birthday balloons', alt: 'Pink balloons and a floral pedestal surround a glowing birthday sign', width: 219, height: 391 },
  { name: 'yellow-and-blue-100-days', label: 'Yellow and blue 100 Days celebration', alt: 'A design sketch and the finished yellow and blue balloon display with illuminated 100 Days letters', width: 293, height: 391 },
], { previews: true })

const corporatePhotos = [
  { name: 'floral-welcome-display', label: 'Floral welcome display', alt: 'Coral flowers, magazines, and a white bowl of rose petals arranged on a display table', width: 361, height: 480 },
  { name: 'seg-solar-welcome', label: 'SEG Solar welcome display', alt: 'A welcome sign framed by red, white, and blue balloons outside the SEG Solar grand opening', width: 320, height: 480 },
  { name: 'catered-reception', label: 'Catered reception', alt: 'Appetizers and drinks arranged around a bright pink Top Seller sign', width: 480, height: 320 },
  { name: 'seg-solar-opening-stage', label: 'SEG Solar grand opening stage', alt: 'A blue-lit grand opening stage with SEG Solar branding and US and Texas flags', width: 480, height: 320 },
  { name: 'seg-solar-exterior', label: 'SEG Solar grand opening exterior', alt: 'Red, white, and blue balloons fly above the decorated SEG Solar building', width: 480, height: 320 },
  { name: 'piano-concert-florals', label: 'Piano concert florals', alt: 'Purple flowers, blue hydrangeas, and candles beside a grand piano', width: 360, height: 480 },
].map(({ name, label, alt, width, height }) => {
  const path = `/gallery-events/corporate-events/${name}`
  return {
    src: `${path}.jpg`,
    thumbnail: { src: `${path}-thumb.jpg`, width, height },
    label,
    alt,
  }
})

const exhibitVideos = galleryVideos('exhibits', [
  { name: 'venue-highlights', label: 'Venue and event highlights', alt: 'An aerial view of a sunlit venue and its terraces', width: 391, height: 293 },
  { name: 'terrace-floral-display', label: 'Terrace floral display', alt: 'Peach and red floral arrangements on outdoor tables beneath palm trees', width: 220, height: 391 },
  { name: 'kind-patches-display', label: 'Kind Patches display', alt: 'Heart-shaped balloons and illuminated signs on a pink and red Kind Patches display', width: 220, height: 391 },
  { name: 'pink-beauty-exhibit', label: 'Pink beauty exhibit', alt: 'A beauty exhibit with pink drapery, product displays, a chandelier, and flowers', width: 391, height: 220 },
])

const liveCommerceMedia = [
  { src: '/gallery-events/live-commerce/callista-western-boots.jpg', alt: 'Callista western boots arranged on wooden crates against a denim backdrop', label: 'Callista western boot display' },
  { src: '/gallery-events/live-commerce/studio-reel-november.jpg', video: '/gallery-events/live-commerce/studio-reel-november.mp4', alt: 'A walkthrough of the BetterDays studio set with green products and plants', label: 'BetterDays set walkthrough' },
  { src: '/gallery-events/live-commerce/jtv-jewelry.jpg', alt: 'Necklaces displayed on stands beneath the JTV logo', label: 'JTV jewelry display' },
  { src: '/gallery-events/live-commerce/studio-reel-2.jpg', video: '/gallery-events/live-commerce/studio-reel-2.mp4', alt: 'A pink summer-themed beauty set with flamingos and surfboards', label: 'Summer beauty set' },
  { src: '/gallery-events/live-commerce/dr-melaxin-set.jpg', alt: 'A camera facing a Dr. Melaxin product display with a foliage wall', label: 'Dr. Melaxin studio set' },
  { src: '/gallery-events/live-commerce/studio-reel-october.jpg', video: '/gallery-events/live-commerce/studio-reel-october.mp4', alt: 'A crew member fitting a curved pink backdrop onto a studio stage', label: 'Pink studio set installation' },
  { src: '/gallery-events/live-commerce/bella-halloween.jpg', alt: 'A camera faces Bella All Natural’s pink and black Halloween balloon display', label: 'Bella All Natural Halloween set' },
  { src: '/gallery-events/live-commerce/studio-reel-1.jpg', video: '/gallery-events/live-commerce/studio-reel-1.mp4', alt: 'A camera films a presenter on a pink beauty set', label: 'Behind the scenes on a beauty set' },
  { src: '/gallery-events/live-commerce/bella-black-friday.jpg', alt: 'Black and gold balloons frame Bella All Natural’s Black Friday set', label: 'Bella All Natural Black Friday set' },
  { src: '/gallery-events/live-commerce/studio-reel-3.jpg', video: '/gallery-events/live-commerce/studio-reel-3.mp4', alt: 'A camera monitor frames a red studio set with drapery and a chandelier', label: 'Red studio set walkthrough' },
  { src: '/gallery-events/live-commerce/nescafe-espresso.jpg', alt: 'Nescafé Gold Espresso jars displayed on a wooden stand', label: 'Nescafé Gold Espresso display' },
].map((item) => ({
  ...item,
  thumbnail: { src: item.src.replace('.jpg', '-thumb.jpg'), width: 220, height: 391 },
}))

export const galleryEventMedia = {
  livestreams: liveCommerceMedia,
  'corporate-events': corporatePhotos,
  weddings: weddingPhotos,
  'private-parties': partyVideos,
  exhibits: exhibitVideos,
}

export default galleryEventMedia
