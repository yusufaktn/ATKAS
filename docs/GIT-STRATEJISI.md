# Geçiş sırasında Git

[Ortak kurallar](https://github.com/yusufaktn/ATKAS/blob/c232e10/AGENTS.md) · [Katkı](https://github.com/yusufaktn/ATKAS/blob/c232e10/CONTRIBUTING.md)

21 Aralık 2026 kontrolünde main 78c585f. [#1](https://github.com/yusufaktn/ATKAS/pull/1) 196fb24, [#2](https://github.com/yusufaktn/ATKAS/pull/2) 25b77a8, [#3](https://github.com/yusufaktn/ATKAS/pull/3) 218b499 ve [#4](https://github.com/yusufaktn/ATKAS/pull/4) c232e10 açık.

- Önce git status --short --branch ve git fetch origin. Açık PR tabanlarını ve dosya kesişimini kontrol et.
- #1 açıkken geçici çalışma için `git worktree add --no-track -b feat/ana-sayfa ../ATKAS-001 origin/feat/dotnet-backend` örneğini kullan. Yerel farkı 196fb24 ile karşılaştır.
- #1 birleşince dal adını korumak için geçici dalı ilgili worktree içinde `git branch -m gecici/ana-sayfa` ile yeniden adlandır. Yeni worktree içinde origin/main üzerinden temiz feat/ana-sayfa oluştur. Sadece bu görevin commit’lerini aktar ve yeniden test et. #2 toplu aktarılmaz.
- Bağımlı görevler temel PR birleşince başlar. #4 içindeki AGENTS, katkı rehberi ve PR şablonunu çoğaltma. #1 ve #4 sonrasında CODEX bağlantısını kök AGENTS.md dosyasına yönlendir.
- docs, test, feat, fix ve refactor öneklerini kullan. git diff --check, git diff --cached --check, git diff --stat origin/main...HEAD ve git status --short --branch ile teslimi kontrol et.
- PR açıklamasına kaynakları, davranışları, bağımlılıkları, gerçek test sonuçlarını ve riskleri yaz. İkinci geliştirici incelemesi ve ekip onayı beklenir.
