import Link from 'next/link'
 
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#F7FEFB]">
      <h2 className="text-4xl font-bold mb-4">Not Found</h2>
      <p className="text-slate-600 mb-8">Could not find requested resource</p>
      <Link href="/" className="text-[#22C55E] hover:underline">
        Return Home
      </Link>
    </div>
  )
}
