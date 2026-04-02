import Image from 'next/image'
import Link from 'next/link'

interface CategoryCardProps {
  id: string
  name: string
  image: string
}

export default function CategoryCard({ id, name, image }: CategoryCardProps) {
  return (
    <Link href={`/category/${id}`} className="group flex flex-col items-center gap-4 cursor-pointer w-full max-w-[200px]">
      <div className="relative w-full aspect-square overflow-hidden bg-cream">
        <Image 
          src={image || '/images/cat_signature.png'} 
          alt={name} 
          fill 
          className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        {/* Subtle overlay */}
        <div className="absolute inset-0 bg-black/5 group-hover:bg-transparent transition-colors duration-500"></div>
      </div>
      <span className="font-serif text-lg text-primary tracking-wide">{name}</span>
    </Link>
  )
}
