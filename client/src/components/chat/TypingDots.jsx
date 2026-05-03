const TypingDots = () => (
  <div className="flex w-fit gap-1 rounded-2xl bg-white px-4 py-3 shadow-sm dark:bg-white/10">
    {[0, 1, 2].map((index) => (
      <span key={index} className="h-2 w-2 animate-bounce rounded-full bg-teal-500" style={{ animationDelay: `${index * 110}ms` }} />
    ))}
  </div>
);

export default TypingDots;
