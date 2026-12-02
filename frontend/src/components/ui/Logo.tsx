import Link from "next/link";
export function Logo({compact=false}:{compact?:boolean}){return <Link href="/" className="inline-flex items-center gap-2.5 font-black tracking-tight" aria-label="ATHLETIX home"><span className="grid size-8 place-items-center bg-lime-400 text-sm text-lime-950">AX</span>{!compact&&<span className="text-lg">ATHLETIX</span>}</Link>}
