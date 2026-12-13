const fs = require('fs');
const path = require('path');

// Helper to get KST date string (YYYY-MM-DD)
const getTodayKST = () => {
  const d = new Date();
  const utc = d.getTime() + (d.getTimezoneOffset() * 60000);
  const kst = new Date(utc + (3600000 * 9));
  const year = kst.getFullYear();
  const month = String(kst.getMonth() + 1).padStart(2, '0');
  const day = String(kst.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const draftsDir = path.join(__dirname, '../drafts');
const blogDir = path.join(__dirname, '../blog');
const indexFile = path.join(__dirname, '../index.html');

// 1. Read all draft files
if (!fs.existsSync(draftsDir)) {
  console.log("No drafts directory found.");
  process.exit(0);
}

const drafts = fs.readdirSync(draftsDir).filter(file => file.endsWith('.html'));

if (drafts.length === 0) {
  console.log("No drafts remaining to publish.");
  process.exit(0);
}

// 2. Pick the first draft
const targetDraftName = drafts[0];
const draftPath = path.join(draftsDir, targetDraftName);
let draftContent = fs.readFileSync(draftPath, 'utf8');

const todayStr = getTodayKST();

// 3. Parse Metadata
const metadata = {};
const metadataMatch = draftContent.match(/<!--\r?\nMETADATA:\r?\ntitle:\s*(.*?)\r?\nexcerpt:\s*(.*?)\r?\ncategory:\s*(.*?)\r?\nbadge:\s*(.*?)\r?\nicon:\s*(.*?)\r?\ngradient:\s*(.*?)\r?\nfilename:\s*(.*?)\r?\n-->/s);

if (!metadataMatch) {
  console.log("Could not parse metadata from draft:", targetDraftName);
  process.exit(1);
}

metadata.title = metadataMatch[1].trim().replace(/\s*\|\s*상우내과의원\s*$/, '');
metadata.excerpt = metadataMatch[2].trim();
metadata.category = metadataMatch[3].trim();
metadata.badge = metadataMatch[4].trim();
metadata.icon = metadataMatch[5].trim();
metadata.gradient = metadataMatch[6].trim();
metadata.filename = metadataMatch[7].trim();

console.log("Target Draft Metadata:", metadata);

// 4. Validate and update the draft file content
if (!draftContent.includes('</html>') || !draftContent.includes('class="post-body"') || !draftContent.includes('application/ld+json')) {
  console.error(`Draft ${targetDraftName} failed structural validation (missing </html>, .post-body, or JSON-LD). Aborting publish.`);
  process.exit(1);
}

draftContent = draftContent.replace(/PUBLISH_DATE/g, todayStr);
draftContent = draftContent.replace(/<span id="publish-date">.*?<\/span>/, `<span id="publish-date">${todayStr}</span>`);
draftContent = draftContent.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');

// Move file to blog/ directory
const publishedPath = path.join(blogDir, metadata.filename);
fs.writeFileSync(publishedPath, draftContent, 'utf8');
fs.unlinkSync(draftPath);

console.log(`Moved ${targetDraftName} to blog/${metadata.filename} and set publish date to ${todayStr}`);

// 5. Update index.html to insert the new card
let indexContent = fs.readFileSync(indexFile, 'utf8');

const newCardHtml = `        <!-- Post (${metadata.title}) - Published -->
        <article class="post-card post-card-item" data-category="${metadata.category}" data-publish-date="${todayStr}">
          <div class="card-header ${metadata.gradient}">
            <div class="card-header-content">
              <div class="card-meta-top">
                <span class="card-badge">${metadata.badge}</span>
                <span class="card-icon"><i class="${metadata.icon}"></i></span>
              </div>
              <a href="./blog/${metadata.filename}" class="card-title-link">
                <h2>${metadata.title}</h2>
              </a>
            </div>
          </div>
          <div class="card-body">
            <p class="card-excerpt">
              ${metadata.excerpt}
            </p>
            <div class="card-footer">
              <span class="card-date">${todayStr}</span>
              <a href="./blog/${metadata.filename}" class="card-readmore">자세히 보기 <i class="fa-solid fa-arrow-right"></i></a>
            </div>
          </div>
        </article>

`;

const blogGridPattern = /<div class="blog-grid">\r?\n/;
if (!blogGridPattern.test(indexContent)) {
  console.log("Error: Could not find <div class=\"blog-grid\"> in index.html");
  process.exit(1);
}

indexContent = indexContent.replace(blogGridPattern, `<div class="blog-grid">\n${newCardHtml}`);
fs.writeFileSync(indexFile, indexContent, 'utf8');
console.log("Updated index.html with the new post card.");

// 6. Rebuild sidebar recommended links in all blog posts (same-category prioritized)
const rebuildSidebars = () => {
  const allBlogFiles = fs.readdirSync(blogDir).filter(file => file.endsWith('.html'));
  
  // Read and parse all active post details (skip noindex redirect stubs)
  const posts = allBlogFiles.map(filename => {
    const filePath = path.join(blogDir, filename);
    const content = fs.readFileSync(filePath, 'utf8');
    if (/<meta name="robots" content="[^"]*noindex/i.test(content)) return null;
    
    const titleMatch = content.match(/<h1 class="post-detail-title">(.*?)<\/h1>/);
    const title = titleMatch ? titleMatch[1].replace(/<[^>]+>/g, '').trim() : "건강 정보";
    
    const badgeMatch = content.match(/<span class="post-category-tag">(.*?)<\/span>/);
    const badge = badgeMatch ? badgeMatch[1].replace(/<[^>]+>/g, '').trim() : "내과 건강정보";

    const dateMatch = content.match(/<span class="post-publish-date">[\s\S]*?<span id="publish-date">(.*?)<\/span>/) || content.match(/<span class="post-publish-date">작성일:\s*(.*?)<\/span>/);
    let date = dateMatch ? dateMatch[1].replace(/<[^>]+>/g, '').trim() : "2026-06-30";
    if (!date || date.length < 10) date = "2026-06-30";
    
    return {
      filename,
      title,
      badge,
      date,
      url: `./${filename}`
    };
  }).filter(Boolean);

  // Sort posts by date descending
  posts.sort((a, b) => b.date.localeCompare(a.date));

  // Update sidebar AND in-article topic cluster in each active blog post file
  const badgeToPillar = {
    '당뇨 클리닉': { filename: 'gyeyang-diabetes-grade1.html', label: '심평원 당뇨 1등급 · 일차의료 만성질환관리 사업 · 전담 코디네이터 1:1 당뇨 클리닉 대표 가이드' },
    '만성질환': { filename: 'gyeyang-hypertension-grade1.html', label: '심평원 고혈압 적정성 평가 1등급 선정: 상우내과의원 맞춤 혈압·대사 관리 대표 가이드' },
    '위·대장내시경': { filename: 'gyeyang-gastroscopy-specialist.html', label: '대한위대장내시경학회 인증 내시경전문의 & 올림푸스 CV-190 수면 위·대장내시경 대표 가이드' },
    '건강검진': { filename: 'gyeyang-auto-checkup-1786412824585.html', label: '국민건강보험공단 국가건강검진 & 5대 암검진 주기 및 정밀 초음파 검진 대표 가이드' },
    '신장질환': { filename: 'gyeyang-auto-kidney-20240726143000.html', label: '신장내과 분과전문의 사구체여과율(eGFR) 단계별 만성 콩팥병 1~5기 통합 관리 대표 가이드' },
    '인공신장실': { filename: 'hemodialysis-chronic-kidney-disease-essential-1702584000000.html', label: '신장내과 전문의 상주 인공신장실: 고효율 온라인 혈액투석여과(Online HDF) 대표 가이드' }
  };

  posts.forEach(curr => {
    const filePath = path.join(blogDir, curr.filename);
    let content = fs.readFileSync(filePath, 'utf8');
    const pillar = badgeToPillar[curr.badge];
    const dmPillar = badgeToPillar['당뇨 클리닉'];
    
    // Prioritize same-category posts (pillar first)
    const sameCat = posts.filter(p => p.filename !== curr.filename && p.badge === curr.badge);
    sameCat.sort((a, b) => {
      if (pillar && a.filename === pillar.filename) return -1;
      if (pillar && b.filename === pillar.filename) return 1;
      return b.date.localeCompare(a.date);
    });
    const otherCat = posts.filter(p => p.filename !== curr.filename && p.badge !== curr.badge);
    const recommended = [...sameCat, ...otherCat].slice(0, 6);
    
    let sidebarHtml = `<div class="sidebar-posts-list">\n`;
    recommended.forEach(op => {
      sidebarHtml += `            <div class="sidebar-post-item">
              <a href="${op.url}" class="sidebar-post-link">[${op.badge}] ${op.title}</a>
              <span class="sidebar-post-date">${op.date}</span>
            </div>\n`;
    });
    sidebarHtml += `          </div>`;

    const sidebarPattern = /[ \t]*<div class="sidebar-posts-list">[\s\S]*?<\/div>\r?\n\s*<\/div>\r?\n\s*<\/aside>/;
    if (sidebarPattern.test(content)) {
      content = content.replace(sidebarPattern, `          ${sidebarHtml}\n        </div>\n      </aside>`);
    }

    // Refresh in-article topic cluster box
    const limit = curr.badge === '당뇨 클리닉' ? 8 : 5;
    const clusterItems = sameCat.filter(p => !pillar || p.filename !== pillar.filename).slice(0, limit);
    let pillarHtml = '';
    if (pillar && pillar.filename !== curr.filename) {
      pillarHtml += `            <div class="post-topic-cluster-pillar">\n              <a href="./${pillar.filename}">\n                <i class="fa-solid fa-star" style="color:#eab308;"></i>\n                <span>[대표 가이드] ${pillar.label}</span>\n                <i class="fa-solid fa-arrow-right" style="margin-left:auto;"></i>\n              </a>\n            </div>\n`;
    }
    if (curr.badge !== '당뇨 클리닉' && dmPillar) {
      pillarHtml += `            <div class="post-topic-cluster-pillar">\n              <a href="./${dmPillar.filename}">\n                <i class="fa-solid fa-award" style="color:var(--color-accent);"></i>\n                <span>[심평원 당뇨 1등급 클리닉] ${dmPillar.label}</span>\n                <i class="fa-solid fa-arrow-right" style="margin-left:auto;"></i>\n              </a>\n            </div>\n`;
    }
    const listHtml = clusterItems.map(item => `              <li>\n                <a href="${item.url}">\n                  <span><i class="fa-solid fa-file-medical" style="color:var(--color-accent); margin-right:6px;"></i> ${item.title}</span>\n                  <i class="fa-solid fa-chevron-right" style="font-size:0.8rem; color:#64748b;"></i>\n                </a>\n              </li>`).join('\n');

    const clusterBox = `          <!-- In-Article Topic Cluster Internal Links -->\n          <div class="post-topic-cluster">\n            <div class="post-topic-cluster-header">\n              <h3 class="post-topic-cluster-title">\n                <i class="fa-solid fa-layer-group"></i> 상우내과의원 [${curr.badge}] 주제별 연관 칼럼 묶음\n              </h3>\n              <span class="post-topic-cluster-badge">${curr.badge} 연관 가이드</span>\n            </div>\n${pillarHtml}            <ul class="post-topic-cluster-list">\n${listHtml}\n            </ul>\n          </div>`;

    content = content.replace(/\s*<!-- In-Article Topic Cluster Internal Links -->\s*<div class="post-topic-cluster">[\s\S]*?<\/ul>\s*<\/div>/g, '');
    content = content.replace(/\s*<\/div>\s*(<!-- GEO Clinic Location)/, `\n\n${clusterBox}\n        </div>\n\n        $1`);

    fs.writeFileSync(filePath, content, 'utf8');
  });

  console.log("Successfully rebuilt category-clustered sidebars and in-article topic clusters in all active blog files.");
};

rebuildSidebars();

// 7. Regenerate sitemap.xml / robots.txt so the new post is discoverable immediately
require('./build-sitemap')();
