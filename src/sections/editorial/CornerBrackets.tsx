// The thin corner brackets used on cards across the chapter site.
export function CornerBrackets({ colour = "#C96C8E" }: { colour?: string }) {
  const base = "pointer-events-none absolute h-2 w-2 opacity-50 transition-opacity group-hover:opacity-100";
  const style = { borderColor: colour };
  return (
    <>
      <span aria-hidden="true" className={`${base} top-2 left-2 border-t border-l`} style={style} />
      <span aria-hidden="true" className={`${base} top-2 right-2 border-t border-r`} style={style} />
      <span aria-hidden="true" className={`${base} bottom-2 left-2 border-b border-l`} style={style} />
      <span aria-hidden="true" className={`${base} bottom-2 right-2 border-b border-r`} style={style} />
    </>
  );
}
