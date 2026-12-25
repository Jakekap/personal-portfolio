import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
gsap.registerPlugin(ScrollTrigger)
// The address bar of a phone resizes the window halfway through a swipe.
ScrollTrigger.config({ ignoreMobileResize: true })
export { gsap, ScrollTrigger }
