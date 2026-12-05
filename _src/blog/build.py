"""Tạo các trang blog tĩnh cho aihr.com.vn.

Cách dùng (chạy ở thư mục gốc repo):
    python _src/blog/build.py

Mỗi bài viết là một file trong _src/blog/posts/<slug>.html:
  - dòng đầu là chú thích JSON: <!--{"title": ..., "description": ..., "date": "YYYY-MM-DD", "image": "assets/....webp", "image_alt": ...}-->
  - phần còn lại là thân bài HTML (h2, h3, p, ul, ol, table...)
Script sinh ra blog/<slug>/index.html, blog/index.html và cập nhật sitemap.xml.
Thư mục _src không được GitHub Pages xuất bản.
"""
import html
import json
import pathlib
import re

ROOT = pathlib.Path(__file__).resolve().parents[2]
POSTS = pathlib.Path(__file__).resolve().parent / "posts"
SITE = "https://aihr.com.vn"
ORDER = [
    "ai-agent-la-gi",
    "lo-trinh-ai-hr-cho-sme",
    "ung-dung-ai-trong-tuyen-dung",
    "chatgpt-cho-nguoi-lam-nhan-su",
    "xay-dung-kpi-bang-ai",
    "tro-ly-ai-hoi-dap-chinh-sach-nhan-su",
]

HEAD = """<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>{title}</title>
<meta name="description" content="{desc}"/>
<link rel="canonical" href="{url}"/>
<meta name="robots" content="index, follow"/>
<meta name="theme-color" content="#061a35"/>
<link rel="icon" href="/favicon.ico" sizes="48x48"/>
<link rel="apple-touch-icon" href="/apple-touch-icon.png"/>
<meta property="og:type" content="{og_type}"/>
<meta property="og:locale" content="vi_VN"/>
<meta property="og:site_name" content="AIHR"/>
<meta property="og:title" content="{og_title}"/>
<meta property="og:description" content="{desc}"/>
<meta property="og:url" content="{url}"/>
<meta property="og:image" content="{SITE}/assets/og-image.jpg"/>
<meta property="og:image:width" content="1200"/>
<meta property="og:image:height" content="630"/>
<meta name="twitter:card" content="summary_large_image"/>
<link rel="stylesheet" href="/assets/blog.css"/>
<script src="/assets/analytics.js" defer></script>
<script type="application/ld+json">{ld}</script>
</head>
<body>
<a class="skip" href="#noi-dung">Bỏ qua menu</a>
<header class="bh"><div class="bw bh-in">
<a class="bh-logo" href="/"><img src="/assets/logo-aihr-transparent-clean.webp" alt="AIHR – về trang chủ" width="360" height="132"/></a>
<nav class="bh-nav" aria-label="Điều hướng chính"><a href="/">Trang chủ</a><a href="/blog/"{blog_current}>Kiến thức AIHR</a><a href="/#tai-nguyen">Tài liệu miễn phí</a></nav>
<a class="bbtn" href="https://zalo.me/0983423822" target="_blank" rel="noopener">Tư vấn Zalo</a>
</div></header>
"""

FOOT = """<footer class="bf"><div class="bw">
<p><strong>AIHR – Human Capital Intelligence</strong> · Đào tạo, tư vấn nghiệp vụ và đồng hành ứng dụng AI HR cho doanh nghiệp SME.</p>
<p><a href="/">Trang chủ</a> · <a href="/blog/">Kiến thức AIHR</a> · <a href="/#hoi-dap">Câu hỏi thường gặp</a> · <a href="/chinh-sach-bao-mat.html">Chính sách bảo mật</a> · Zalo <a href="https://zalo.me/0983423822" target="_blank" rel="noopener">098 342 3822</a></p>
<p>© 2026 AIHR.com.vn</p>
</div></footer>
</body>
</html>
"""

CTA = """<aside class="cta">
<h2>Nhận “Bản đồ AI Agent cho Phòng Nhân sự”</h2>
<p>Bản đồ 6 AI Agent HR, mẫu thiết kế Agent kèm ví dụ, kế hoạch thử nghiệm 30 ngày, quy tắc quản trị dữ liệu và checklist sẵn sàng; phụ lục 50 prompt và 4 mẫu chi tiết (PDF miễn phí, 16 trang).</p>
<p class="cta-btns"><a class="bbtn" href="/#tai-nguyen">Nhận tài liệu miễn phí</a><a class="bbtn ghost" href="https://zalo.me/0983423822" target="_blank" rel="noopener">Trao đổi qua Zalo</a></p>
</aside>
"""

ORG = {"@type": "Organization", "@id": f"{SITE}/#org", "name": "AIHR – Human Capital Intelligence", "url": f"{SITE}/",
       "logo": f"{SITE}/assets/icon-512.png"}
AUTHOR = {"@type": "Person", "@id": f"{SITE}/#expert", "name": "Ngô Phú Mạnh", "jobTitle": "HRD & AI HR Architect", "url": f"{SITE}/#chuyen-gia"}


def vn_date(d):
    y, m, dd = d.split("-")
    return f"{dd}/{m}/{y}"


def load(slug):
    raw = (POSTS / f"{slug}.html").read_text(encoding="utf-8")
    m = re.match(r"\s*<!--(.*?)-->\s*", raw, re.S)
    meta = json.loads(m.group(1))
    body = raw[m.end():].strip()
    text = re.sub(r"<[^>]+>", " ", body)
    meta["words"] = len(text.split())
    meta["minutes"] = max(1, round(meta["words"] / 220))
    meta["slug"] = slug
    meta["url"] = f"{SITE}/blog/{slug}/"
    meta["body"] = body
    # mục lục từ các thẻ h2 có id
    meta["toc"] = re.findall(r'<h2 id="([^"]+)">(.*?)</h2>', body)
    return meta


def ld_json(obj):
    return json.dumps(obj, ensure_ascii=False).replace("</", "<\\/")


def build_post(p, others):
    e = html.escape
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "BlogPosting", "@id": p["url"] + "#article", "headline": p["title"], "description": p["description"],
         "image": f"{SITE}/{p['image']}", "datePublished": p["date"], "dateModified": p.get("updated", p["date"]),
         "inLanguage": "vi", "mainEntityOfPage": p["url"], "wordCount": p["words"], "author": AUTHOR, "publisher": ORG},
        {"@type": "BreadcrumbList", "itemListElement": [
            {"@type": "ListItem", "position": 1, "name": "Trang chủ", "item": f"{SITE}/"},
            {"@type": "ListItem", "position": 2, "name": "Kiến thức AIHR", "item": f"{SITE}/blog/"},
            {"@type": "ListItem", "position": 3, "name": p["title"], "item": p["url"]}]}]}
    out = HEAD.format(title=e(p["title"]) + " | AIHR", desc=e(p["description"]), url=p["url"], og_type="article",
                      og_title=e(p["title"]), SITE=SITE, ld=ld_json(ld), blog_current="")
    toc = "".join(f'<li><a href="#{i}">{t}</a></li>' for i, t in p["toc"])
    related = "".join(
        f'<li><a href="/blog/{o["slug"]}/">{e(o["title"])}</a></li>' for o in others)
    out += f"""<main id="noi-dung" class="bw post">
<nav class="crumbs" aria-label="Breadcrumb"><a href="/">Trang chủ</a> › <a href="/blog/">Kiến thức AIHR</a></nav>
<article>
<header class="post-head">
<h1>{e(p["title"])}</h1>
<p class="post-meta">{e(AUTHOR["name"])} – HRD &amp; AI HR Architect · <time datetime="{p["date"]}">{vn_date(p["date"])}</time> · {p["minutes"]} phút đọc</p>
<img class="post-img" src="/{p["image"]}" alt="{e(p["image_alt"])}" width="1672" height="941"/>
</header>
<nav class="toc" aria-label="Mục lục"><strong>Nội dung chính</strong><ol>{toc}</ol></nav>
<div class="post-body">
{p["body"]}
</div>
</article>
{CTA}<section class="related"><h2>Bài viết liên quan</h2><ul>{related}</ul></section>
</main>
"""
    out += FOOT
    d = ROOT / "blog" / p["slug"]
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(out, encoding="utf-8")


def build_index(posts):
    e = html.escape
    url = f"{SITE}/blog/"
    desc = "Kiến thức AIHR: bài viết thực tế về ứng dụng AI và AI Agent trong quản trị nhân sự: AI Agent, tuyển dụng, KPI, chính sách, ChatGPT cho HR và lộ trình AI HR cho doanh nghiệp."
    ld = {"@context": "https://schema.org", "@type": "Blog", "@id": url + "#blog", "name": "Kiến thức AIHR", "url": url,
          "description": desc, "inLanguage": "vi", "publisher": ORG,
          "blogPost": [{"@type": "BlogPosting", "headline": p["title"], "url": p["url"], "datePublished": p["date"]} for p in posts]}
    out = HEAD.format(title="Kiến thức AIHR – Phòng Nhân sự cùng AI Agent | AIHR", desc=e(desc), url=url, og_type="website",
                      og_title="Kiến thức AIHR", SITE=SITE, ld=ld_json(ld), blog_current=' aria-current="page"')
    cards = "".join(f"""<article class="card"><a href="/blog/{p["slug"]}/"><img src="/{p["image"]}" alt="" width="1672" height="941" loading="lazy"/>
<h2>{e(p["title"])}</h2></a><p>{e(p["description"])}</p><p class="post-meta"><time datetime="{p["date"]}">{vn_date(p["date"])}</time> · {p["minutes"]} phút đọc</p></article>""" for p in posts)
    out += f"""<main id="noi-dung" class="bw">
<header class="blog-head"><p class="eyebrow">Kiến thức AIHR</p><h1>Kiến thức nền tảng cho Phòng Nhân sự AI Agent</h1>
<p>Hướng dẫn thực tế, viết cho HR Manager, chuyên viên nhân sự và chủ doanh nghiệp SME muốn đưa AI vào công việc nhân sự một cách an toàn, có kiểm soát.</p></header>
<div class="cards">{cards}</div>
{CTA}</main>
"""
    out += FOOT
    (ROOT / "blog").mkdir(exist_ok=True)
    (ROOT / "blog" / "index.html").write_text(out, encoding="utf-8")


def build_sitemap(posts):
    urls = [(f"{SITE}/", "2026-12-05"), (f"{SITE}/blog/", max(p["date"] for p in posts))]
    urls += [(p["url"], p.get("updated", p["date"])) for p in posts]
    urls.append((f"{SITE}/chinh-sach-bao-mat.html", "2026-12-03"))
    body = "".join(f"  <url><loc>{u}</loc><lastmod>{d}</lastmod></url>\n" for u, d in urls)
    (ROOT / "sitemap.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + body + "</urlset>\n",
        encoding="utf-8")


def main():
    posts = [load(s) for s in ORDER if (POSTS / f"{s}.html").exists()]
    for p in posts:
        others = [o for o in posts if o is not p][:3]
        build_post(p, others)
        print(f"{p['slug']}: {p['words']} words, {p['minutes']} min")
    build_index(posts)
    build_sitemap(posts)


if __name__ == "__main__":
    main()
