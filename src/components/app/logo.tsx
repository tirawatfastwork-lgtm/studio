import Image from 'next/image';

export function Logo({ className, ...props }: { className?: string }) {
  return (
    <div className={className} {...props}>
      <Image
        src="https://storage.googleapis.com/aifirebase-7304258960.appspot.com/public/pohhoon-logo.png"
        alt="เพาะหุ้น Logo"
        width={160}
        height={40}
        className="object-contain"
        priority
      />
    </div>
  );
}
