import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Icon } from "@/components/hub-ui";
import hubPreview from "./certification-hub.png";
import "./portfolio.css";

export const metadata: Metadata = {
  title: "Portfolio dự án | Certification Hub",
  description: "Giới thiệu Certification Hub, một ứng dụng xây lộ trình, học và luyện thi chứng chỉ.",
};

const workflows = [
  { icon: "theory", title: "Xây lộ trình", description: "Tạo chứng chỉ, chia chủ đề thành module và theo dõi những bài đã hoàn thành." },
  { icon: "knowledge", title: "Học và ghi chú", description: "Mở từng bài trong chế độ đọc, ghi chú bằng Markdown và chuyển sang bài lab liên quan." },
  { icon: "exam", title: "Luyện thi", description: "Ôn bằng flashcards, luyện câu hỏi và xem kết quả bài thi mô phỏng." },
] as const;

export default function PortfolioPage() {
  return (
    <div className="folio-portfolio">
      <a className="folio-skip" href="#portfolio-main">Đến nội dung chính</a>
      <header className="folio-header">
        <div className="folio-header-inner">
          <span className="folio-wordmark"><span className="folio-mark"><Icon name="logo" size={19}/></span>Portfolio dự án</span>
          <nav className="folio-nav" aria-label="Điều hướng portfolio">
            <a href="#du-an">Dự án</a>
            <Link className="folio-nav-link" href="/" prefetch={false}>Mở Hub <Icon name="arrow" size={15}/></Link>
          </nav>
        </div>
      </header>

      <main id="portfolio-main" className="folio-main" tabIndex={-1}>
        <section id="du-an" className="folio-hero" aria-labelledby="portfolio-title">
          <div className="folio-intro">
            <p className="folio-kicker">Dự án nổi bật <span aria-hidden="true"/> Certification Hub</p>
            <h1 id="portfolio-title">Không gian học <em>chứng chỉ.</em></h1>
            <p className="folio-description">Một ứng dụng để xây lộ trình, ghi chú từng bài và luyện thi theo tiến độ của bạn.</p>
            <div className="folio-actions">
              <Link className="folio-primary" href="/" prefetch={false}>Mở Certification Hub <Icon name="arrow" size={18}/></Link>
              <a className="folio-detail-link" href="#cach-hoat-dong">Xem cách hoạt động <Icon name="down" size={15}/></a>
            </div>
          </div>

          <figure className="folio-figure">
            <Link className="folio-preview-link" href="/" prefetch={false} aria-label="Mở Certification Hub từ ảnh xem trước">
              <Image src={hubPreview} alt="Màn hình đọc bài IAM với mục lục, ghi chú và lộ trình chứng chỉ" unoptimized loading="eager"/>
            </Link>
            <figcaption><span>Certification Hub</span><span>Giao diện đọc bài học</span></figcaption>
          </figure>
        </section>

        <section id="cach-hoat-dong" className="folio-workflow" aria-labelledby="workflow-title">
          <div className="folio-workflow-heading">
            <p className="folio-kicker">Luồng học</p>
            <h2 id="workflow-title">Từ bài học đến bài thi thử</h2>
          </div>
          <ul className="folio-workflow-list">
            {workflows.map(({ icon, title, description }) => (
              <li key={title}><span className="folio-workflow-icon"><Icon name={icon} size={20}/></span><div><h3>{title}</h3><p>{description}</p></div></li>
            ))}
          </ul>
        </section>
      </main>

      <footer className="folio-footer">
        <span>Portfolio dự án</span>
        <Link className="folio-nav-link" href="/" prefetch={false}>Certification Hub <Icon name="arrow" size={15}/></Link>
      </footer>
    </div>
  );
}
