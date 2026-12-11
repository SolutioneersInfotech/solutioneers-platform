import Link from "next/link";
export default function SubpageFooter() {
  return (
    <footer className="shell subpage-footer">
      <Link className="brand" href="/#home">
        Solutioneers<span>.</span>
      </Link>
      <Link href="/#contact">Let’s build your next chapter ↗</Link>
      <Link href="/articles">Articles & insights</Link>
      <Link href="/privacy">Privacy Policy</Link>
      <Link href="/terms-of-service">Terms of Service</Link>
      <Link href="/data-deletion">Data Deletion</Link>
      <span>© {new Date().getFullYear()} Solutioneers</span>
    </footer>
  );
}
