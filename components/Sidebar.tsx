import React from 'react'
import Link from 'next/link'

function Sidebar() {
  return (
    <div className='flex flex-col justify-center items-center gap-5 h-screen w-[10%]'>
        <Link href="/" className="text-sm text-[#999999] hover:text-[#e6e6e6] transition-colors">Tracker</Link>
        <Link href="/analytics" className="text-sm text-[#999999] hover:text-[#e6e6e6] transition-colors">Analytics</Link>
    </div>
  )
}

export default Sidebar