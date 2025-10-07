"use client"

import { useEffect, useState, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Play, Pause, Volume2, VolumeX, Heart } from "lucide-react"

export default function Home() {
  const [musicPlaying, setMusicPlaying] = useState(false)
  const [rainSoundPlaying, setRainSoundPlaying] = useState(true)
  const [showHiddenMessage, setShowHiddenMessage] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const reflectionCanvasRef = useRef<HTMLCanvasElement>(null)
  const lightningRef = useRef<HTMLDivElement>(null)
  const musicRef = useRef<HTMLAudioElement>(null)
  const rainSoundRef = useRef<HTMLAudioElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = window.innerHeight

    const raindrops: Array<{ x: number; y: number; speed: number; length: number; opacity: number }> = []

    // Create more visible raindrops
    for (let i = 0; i < 200; i++) {
      raindrops.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        speed: Math.random() * 4 + 3,
        length: Math.random() * 25 + 15,
        opacity: Math.random() * 0.4 + 0.5,
      })
    }

    function animate() {
      if (!ctx || !canvas) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      raindrops.forEach((drop) => {
        // Create gradient for each raindrop for better visibility
        const gradient = ctx.createLinearGradient(drop.x, drop.y, drop.x, drop.y + drop.length)
        gradient.addColorStop(0, `rgba(212, 175, 55, ${drop.opacity})`)
        gradient.addColorStop(1, `rgba(232, 180, 184, ${drop.opacity * 0.6})`)

        ctx.strokeStyle = gradient
        ctx.lineWidth = 2
        ctx.lineCap = "round"

        ctx.beginPath()
        ctx.moveTo(drop.x, drop.y)
        ctx.lineTo(drop.x, drop.y + drop.length)
        ctx.stroke()

        drop.y += drop.speed

        if (drop.y > canvas.height) {
          drop.y = -drop.length
          drop.x = Math.random() * canvas.width
        }
      })

      requestAnimationFrame(animate)
    }

    animate()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
    }

    window.addEventListener("resize", handleResize)
    return () => window.removeEventListener("resize", handleResize)
  }, [])

  useEffect(() => {
    const canvas = reflectionCanvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    canvas.width = window.innerWidth
    canvas.height = 150

    const splashes: Array<{ x: number; radius: number; opacity: number; maxRadius: number }> = []

    function createSplash() {
      splashes.push({
        x: Math.random() * canvas.width,
        radius: 0,
        opacity: 0.8,
        maxRadius: Math.random() * 30 + 20,
      })
    }

    // Create splashes periodically
    const splashInterval = setInterval(() => {
      if (Math.random() > 0.7) {
        createSplash()
      }
    }, 100)

    function animateReflection() {
      if (!ctx || !canvas) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      splashes.forEach((splash, index) => {
        ctx.beginPath()
        ctx.arc(splash.x, canvas.height - 20, splash.radius, 0, Math.PI * 2)
        ctx.strokeStyle = `rgba(212, 175, 55, ${splash.opacity})`
        ctx.lineWidth = 2
        ctx.stroke()

        splash.radius += 1.5
        splash.opacity -= 0.02

        if (splash.opacity <= 0 || splash.radius >= splash.maxRadius) {
          splashes.splice(index, 1)
        }
      })

      requestAnimationFrame(animateReflection)
    }

    animateReflection()

    const handleResize = () => {
      canvas.width = window.innerWidth
      canvas.height = 150
    }

    window.addEventListener("resize", handleResize)
    return () => {
      window.removeEventListener("resize", handleResize)
      clearInterval(splashInterval)
    }
  }, [])

  useEffect(() => {
    const triggerLightning = () => {
      if (lightningRef.current) {
        lightningRef.current.style.animation = "lightning 0.5s ease-out"
        setTimeout(() => {
          if (lightningRef.current) {
            lightningRef.current.style.animation = ""
          }
        }, 500)
      }
    }

    // Random lightning every 8-15 seconds
    const lightningInterval = setInterval(
      () => {
        if (Math.random() > 0.5) {
          triggerLightning()
        }
      },
      Math.random() * 7000 + 8000,
    )

    return () => clearInterval(lightningInterval)
  }, [])

  // Intersection Observer for section animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible")
          }
        })
      },
      { threshold: 0.2 },
    )

    const sections = document.querySelectorAll(".section-transition")
    sections.forEach((section) => observer.observe(section))

    return () => observer.disconnect()
  }, [])

  const toggleMusic = () => {
    if (musicRef.current) {
      if (musicPlaying) {
        musicRef.current.pause()
      } else {
        musicRef.current.play()
      }
      setMusicPlaying(!musicPlaying)
    }
  }

  const toggleRainSound = () => {
    if (rainSoundRef.current) {
      if (rainSoundPlaying) {
        rainSoundRef.current.pause()
      } else {
        rainSoundRef.current.play()
      }
      setRainSoundPlaying(!rainSoundPlaying)
    }
  }

  useEffect(() => {
    // Auto-play rain sound on mount
    if (rainSoundRef.current) {
      rainSoundRef.current.play().catch(() => {
        // Auto-play might be blocked by browser
        setRainSoundPlaying(false)
      })
    }
  }, [])

  return (
    <main className="relative min-h-screen">
      {/* Rain Canvas */}
      <canvas ref={canvasRef} id="rain-canvas" />

      <canvas ref={reflectionCanvasRef} id="reflection-canvas" />

      <div ref={lightningRef} className="lightning-flash" />

      {/* Mist Effect */}
      <div className="mist" />

      {/* Audio Elements */}
      <audio ref={musicRef} loop>
        <source src="/placeholder.mp3" type="audio/mpeg" />
      </audio>
      <audio ref={rainSoundRef} loop>
        <source src="/placeholder.mp3" type="audio/mpeg" />
      </audio>

      {/* Audio Controls */}
      <div className="fixed top-6 right-6 z-50 flex gap-3">
        <Button
          onClick={toggleMusic}
          size="icon"
          variant="outline"
          className="bg-card/80 backdrop-blur-sm border-primary/30 hover:bg-primary/20"
        >
          {musicPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
        </Button>
        <Button
          onClick={toggleRainSound}
          size="icon"
          variant="outline"
          className="bg-card/80 backdrop-blur-sm border-primary/30 hover:bg-primary/20"
        >
          {rainSoundPlaying ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
        </Button>
      </div>

      {/* Hero Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4">
        <div className="text-center fade-in">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-serif text-primary mb-8 text-balance">
            Under the Rain, You
          </h1>
          <p className="text-xl md:text-2xl lg:text-3xl text-secondary font-serif italic text-pretty max-w-3xl mx-auto">
            Every drop reminds me of a moment with you…
          </p>
        </div>
      </section>

      {/* How We Met Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-4xl mx-auto section-transition">
          <Card className="bg-card/60 backdrop-blur-md border-primary/20 p-8 md:p-12">
            <h2 className="text-4xl md:text-5xl font-serif text-primary mb-6 text-center">The First Raindrop</h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-center text-pretty">
              It was a rainy afternoon when our paths first crossed. The world seemed to slow down, and in that moment,
              I knew something magical was beginning. Like the first drop of rain that signals a storm, you entered my
              life and changed everything.
            </p>
          </Card>
        </div>
      </section>

      {/* First Date Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-4xl mx-auto section-transition">
          <Card className="bg-card/60 backdrop-blur-md border-secondary/20 p-8 md:p-12">
            <h2 className="text-4xl md:text-5xl font-serif text-secondary mb-6 text-center">Dancing in the Storm</h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-center text-pretty">
              Our first date was unexpected, spontaneous, and perfect. We talked for hours as the rain fell around us,
              creating our own little world. Every laugh, every shared glance, every moment felt like destiny unfolding
              before our eyes.
            </p>
          </Card>
        </div>
      </section>

      {/* Photo Gallery Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-6xl mx-auto section-transition">
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-12 text-center">Moments Captured in Time</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="photo-glow rounded-lg overflow-hidden aspect-square">
                <img
                  src={`/romantic-couple-memory-.jpg?height=400&width=400&query=romantic couple memory ${i}`}
                  alt={`Memory ${i}`}
                  className="w-full h-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Special Memories Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="max-w-4xl mx-auto section-transition">
          <Card className="bg-card/60 backdrop-blur-md border-primary/20 p-8 md:p-12">
            <h2 className="text-4xl md:text-5xl font-serif text-primary mb-6 text-center">A Thousand Rainy Days</h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-center mb-8 text-pretty">
              Through every season, every challenge, every joy—we've grown together. Like rain nourishing the earth, our
              love has deepened and flourished. Each memory is a treasure, each moment a gift I hold close to my heart.
            </p>
            <div className="text-center">
              <Button
                onClick={() => setShowHiddenMessage(!showHiddenMessage)}
                variant="outline"
                className="border-secondary text-secondary hover:bg-secondary/20"
              >
                {showHiddenMessage ? "Hide Message" : "Reveal Hidden Message"}
              </Button>
              {showHiddenMessage && (
                <div className="mt-6 p-6 bg-primary/10 rounded-lg border border-primary/30">
                  <p className="text-lg text-foreground italic font-serif text-pretty">
                    "In every lifetime, in every universe, I would choose you. You are my home, my peace, my forever.
                    Thank you for being the rain that brought life to my world."
                  </p>
                </div>
              )}
            </div>
          </Card>
        </div>
      </section>

      {/* Final Heart Section */}
      <section className="relative z-10 min-h-screen flex items-center justify-center px-4 py-20">
        <div className="text-center section-transition">
          <div className="heart-glow mb-8 inline-block">
            <Heart className="w-32 h-32 md:w-48 md:h-48 text-primary fill-primary" />
          </div>
          <h2 className="text-4xl md:text-6xl lg:text-7xl font-serif text-primary mb-6 text-balance">
            Forever Begins with You
          </h2>
          <p className="text-xl md:text-2xl text-secondary font-serif italic text-pretty">Happy Anniversary, my love</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-8 text-center text-muted-foreground text-sm">
        <p>Made with love and rain</p>
      </footer>
    </main>
  )
}
