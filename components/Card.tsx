export default function Card({ children, title, className = '' }: any) {
  return (
    <div className={`bg-white rounded-lg shadow-md border p-6 ${className}`}>
      {title && <h3 className="text-lg font-semibold mb-4">{title}</h3>}
      {children}
    </div>
  )
}
