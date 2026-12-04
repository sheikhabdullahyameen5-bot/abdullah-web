const P = {
  home: 'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10',
  star: 'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',
  user: 'M12 12a4 4 0 100-8 4 4 0 000 8zm-7 9a7 7 0 0114 0',
  split: 'M6 3v6a6 6 0 006 6h0a6 6 0 016 6M18 3v6a6 6 0 01-3 5.2M6 21v-2',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  play: 'M7 4.5v15l12.5-7.5z',
  flow: 'M4 6h5v5H4zM15 13h5v5h-5zM9 8.5h3a3 3 0 013 3V13',
  quote: 'M9 7H5v6h4l-2 4M19 7h-4v6h4l-2 4',
  tag: 'M3 12V4h8l10 10-8 8zM7.5 7.5h.01',
  help: 'M9.1 9a3 3 0 015.8 1c0 2-3 2.5-3 4.5M12 18h.01M12 22a10 10 0 100-20 10 10 0 000 20z',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  arrow: 'M5 12h14M13 6l6 6-6 6',
  arrowUpRight: 'M7 17L17 7M9 7h8v8',
  check: 'M4 12.5l5 5L20 6.5',
  plus: 'M12 5v14M5 12h14',
  close: 'M6 6l12 12M18 6L6 18',
  chevL: 'M15 5l-7 7 7 7',
  chevR: 'M9 5l7 7-7 7',
  menu: 'M4 7h16M4 12h16M4 17h16',
  chat: 'M20 11.5a7.5 7.5 0 01-11 6.6L4.5 19.5l1.3-4A7.5 7.5 0 1120 11.5z',
  sparkle: 'M12 3.5l1.7 4.8 4.8 1.7-4.8 1.7L12 16.5l-1.7-4.8L5.5 10l4.8-1.7z',
  send: 'M5 12h13M12.5 6l6 6-6 6',
  refresh: 'M4.5 12a7.5 7.5 0 0112.8-5.3L19.5 9M19.5 4.5V9H15M19.5 12a7.5 7.5 0 01-12.8 5.3L4.5 15M4.5 19.5V15H9',
  x: 'M4 4h4.6L20 20h-4.6zM19.6 4l-6.5 7.1M4.4 20l6.5-7.1',
  behance: 'M3 6.5h4.8a2.6 2.6 0 010 5.2H3zm0 5.2h5.3a2.65 2.65 0 010 5.3H3zM3 6.5V17M14 13.8h7a3.5 3.5 0 10-.9 2.6M15 8h5',
  whatsapp: 'M20 12a8 8 0 01-11.9 7L4 20l1.1-4A8 8 0 1120 12z',
  linkedin: 'M4 9h4v11H4zM6 4a2 2 0 110 4 2 2 0 010-4zM10 9h4v1.6C14.8 9.4 16 9 17 9c3 0 3.5 2 3.5 4.5V20h-4v-5.6c0-1.2-.3-2-1.5-2s-1.9.9-1.9 2.1V20H9z',
  expand: 'M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5',
}
export default function Icon({ name, className = 'h-5 w-5', stroke = 1.7, fill = false }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={P[name] || P.arrow} />
    </svg>
  )
}
