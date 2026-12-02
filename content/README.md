# Soạn tài liệu cho Certification Hub

Mở thư mục `content/` làm Obsidian vault. Chỉnh hướng dẫn thực hành trong Markdown, xem trước trên Certification Hub và lưu bài học cá nhân trong **Nhật ký thực hành**.

| Bạn muốn làm gì | Mở ở đâu |
| --- | --- |
| Soạn hoặc sửa lab AWS | [SAA-C03](aws-saa-c03/README.md) · [Ví dụ lab VPC](aws-saa-c03/modules/01-secure/labs/secure-vpc/README.md) |
| Soạn hoặc sửa lab Kubernetes | [CKA](cncf-cka/README.md) · [Ví dụ lab kind](cncf-cka/modules/01-cluster/labs/kind-sandbox/README.md) |
| Viết nháp, chọn ảnh hoặc thử mẫu | [Bản nháp trên máy](_drafts/README.md) |
| Ghi kết quả của lần thực hành | Mở lab trên web, chọn **Mở nhật ký thực hành** |

## Mở vault trong Obsidian

1. Trong Obsidian, chọn **Open folder as vault** và trỏ tới thư mục `content` trong repo `certification`. Mở `README.md` ở ngay gốc vault.
2. Vào **Settings → Files and links** và đặt cấu hình sau. [Cài đặt Obsidian](https://obsidian.md/help/settings#files-and-links)

   | Setting | Giá trị |
   | --- | --- |
   | New link format | Relative path to file |
   | Use Wikilinks | Tắt |
   | Default location for new attachments | In subfolder under current folder |
   | Subfolder name | `assets` |
   | Default location for new notes | In the folder specified below → `_drafts` |

3. Trong **Core plugins**, bật **Templates** rồi đặt **Template folder location** thành `_templates/hands-on`. Tạo một note trống và dùng **Templates: Insert template**, hoặc sao chép nội dung mẫu trong **Source mode** để có cả frontmatter ở đầu file. [Obsidian Templates](https://obsidian.md/help/plugins/templates)

## Cấu trúc thư mục

Các thư mục dùng khi soạn lab SAA-C03 và CKA được bố trí như sau.

```text
content/                              # Obsidian vault
├── README.md                         # Hướng dẫn này
├── _drafts/                          # Bản nháp trên máy
├── _templates/
│   ├── hands-on/                     # Mẫu dùng chung cho SAA-C03 và CKA
│   ├── journal/                      # Mẫu ghi chép cá nhân
│   └── legacy/                       # Mẫu của lộ trình cũ
├── aws-saa-c03/                      # SAA-C03
└── cncf-cka/                         # CKA
```

Mỗi chứng chỉ thực hành dùng cùng một cấu trúc.

```text
<certification-id>/
├── README.md                         # Metadata của lộ trình
├── README.en.md                      # Bản tiếng Anh của lộ trình
├── modules/
│   └── <thu-muc-module>/
│       ├── README.md                 # Tổng quan và nguồn học bên ngoài
│       ├── README.en.md
│       ├── labs/
│       │   └── <thu-muc-lab>/
│       │       ├── README.md         # Frontmatter và hướng dẫn tiếng Việt
│       │       ├── README.en.md      # Hướng dẫn tiếng Anh, nếu có
│       │       └── assets/           # Ảnh và PDF dùng trong bài
│       └── integration/
│           └── README.md             # Lab tích hợp của module
└── capstone/
    └── README.md                     # Bài tổng hợp của chứng chỉ
```

`integration/` và `capstone/` cũng có thể có `README.en.md` và `assets/` cạnh README chính.

## Tạo lab đầu tiên

1. Chọn chứng chỉ và module. Ví dụ, để thêm một lab vào module đầu của CKA, dùng `cncf-cka/modules/01-cluster/labs/<ten-lab>/README.md`.
2. Sao chép [mẫu lab](_templates/hands-on/lab.md) vào `README.md`. Đặt `id` duy nhất trong chứng chỉ, viết thường và dùng dấu gạch ngang. Lấy `moduleId` từ trường `id` trong README của module. Ví dụ `01-cluster` là tên thư mục, còn `cluster-architecture` là ID module.
3. Giữ `draft: true` khi viết. Trường này ẩn lab trên web và frontmatter vẫn được kiểm tra. Lưu bản nháp tự do trong `_drafts/` nếu chưa muốn đưa vào Git.
4. Viết mục tiêu, điều kiện, bước triển khai, kết quả mong đợi và cách dọn tài nguyên. Dùng `sourceUrl` để gắn bài lý thuyết tương ứng, chẳng hạn bài Preporato cho SAA-C03 hoặc tài liệu Kubernetes cho CKA.
5. Nếu dịch, tạo `README.en.md` cạnh bản gốc từ [mẫu tiếng Anh](_templates/hands-on/translation.md). Điền `title`, `description` và phần thân tiếng Anh. Hai bản dùng cùng ID, thứ tự và điều kiện tiên quyết từ README chính. Website hiển thị một bản theo ngôn ngữ đã chọn và dùng bản gốc nếu thiếu bản dịch.
6. Đặt `draft: false` để xem bài trong Lab Reader khi đồng bộ trên máy. Lab sẽ được đưa lên website sau khi thay đổi được push và deploy.

| Frontmatter | Cách điền |
| --- | --- |
| `id`, `title`, `description` | ID ổn định, tiêu đề và kết quả cần đạt. Giữ ID của bài đã xuất bản để URL, bookmark và tiến độ vẫn trỏ đúng lab. |
| `moduleId`, `type` | ID của module và một trong `hands-on`, `integration`, `capstone`. Capstone bỏ `moduleId`. |
| `difficulty`, `estimatedMinutes`, `mode` | `beginner`, `intermediate` hoặc `advanced`. Điền số phút nguyên và chọn `sandbox`, `simulation` hoặc `either`. |
| `order`, `services` | Số thứ tự và danh sách dịch vụ hoặc công cụ, ví dụ `[kubectl, Service]`. |
| `prerequisites` | Danh sách ID của các lab đã xuất bản cần hoàn thành trước, hoặc `[]` nếu bài độc lập. |
| `sourceUrl`, `draft` | Link bài học nguồn và trạng thái nháp. `draft: true` áp dụng cho lab loại `hands-on`. |

Dùng [mẫu module](_templates/hands-on/module.md) cho tổng quan và `theoryUrl` cho liên kết học bên ngoài. [Mẫu tích hợp](_templates/hands-on/integration.md) cần ít nhất một prerequisite là lab thực hành trong cùng module. [Mẫu capstone](_templates/hands-on/capstone.md) cần ID của mọi lab tích hợp trong lộ trình. Khi thêm module mới, chuẩn bị ít nhất một lab thực hành và một bài tích hợp rồi bổ sung ID bài tích hợp vào prerequisite của capstone.

## Đưa ảnh, lệnh và sơ đồ vào đúng vị trí

- Dùng `## Chuẩn bị`, `## Triển khai`, `## Xác nhận` và `## Dọn dẹp` để Lab Reader nhận diện các phần và tạo mục lục. Dùng `###` cho các bước con.
- Đặt ảnh ngay sau bước mà ảnh minh họa. Ví dụ chụp trạng thái PVC ở phần **Xác nhận**, rồi ghi trạng thái cần nhìn thấy dưới ảnh. Đặt file trong `assets/` cạnh README và viết `![PVC ở trạng thái Bound](assets/pvc-bound.png)`.
- Dùng PNG, JPEG, WebP hoặc GIF cho ảnh. PDF trong `assets/` dùng link Markdown. [Ví dụ ảnh kiến trúc trong capstone SAA](aws-saa-c03/capstone/README.md)
- Dùng code fence `bash`, `yaml`, `json` hoặc ngôn ngữ phù hợp để web tô màu và cho sao chép lệnh. Dùng code fence `mermaid` cho sơ đồ và checklist Markdown cho các phép xác nhận.
- Liên kết sang bài khác bằng đường dẫn tương đối, ví dụ `[Lab kế bên](../ten-lab/README.md)`. Khi trỏ đến mục trên web, anchor bỏ dấu và dùng dấu gạch ngang, ví dụ `#don-dep`. Dùng cú pháp Markdown chuẩn cho ảnh và link trong bài xuất bản.
- Rà soát ảnh và output trước khi commit. Thay token, mật khẩu và thông tin nhận dạng riêng bằng dữ liệu mẫu.

## Dùng website để ghi chép

1. Chọn chứng chỉ, mở **Thực hành AWS** hoặc **Thực hành Kubernetes**, rồi mở lab đang làm.
2. Chuyển sang **Thực hành** trong Lab Reader. Sau khi chạy và kiểm tra kết quả, chọn **Xác nhận lab** để lưu môi trường, output và kết luận.
3. Chọn **Mở nhật ký thực hành → Ghi nhật ký**. Dán nội dung từ [mẫu ghi chép](_templates/journal/lab-session.md) và điền lệnh đã chạy, lỗi gặp phải, cách xử lý và điều học được. Có thể tải tệp hoặc ảnh lên lab hoặc gắn một tệp có sẵn trong thư viện.
4. Tiến độ, nhật ký và tệp cá nhân được lưu trong trình duyệt. Dùng **Cài đặt → Sao lưu và khôi phục → Xuất bản sao lưu** để giữ bản sao trước khi chuyển trình duyệt hoặc thiết bị.

Khi muốn đưa một phát hiện từ nhật ký vào tài liệu chung, biên tập lại phần cần chia sẻ trong README của lab rồi xuất bản qua GitHub.

## Xem trước và xuất bản

Mở terminal ở thư mục repo `certification`. Với Node.js 22+ và npm, chạy các lệnh sau để cài dependency và mở web xem trước. Trên Windows PowerShell, có thể dùng `npm.cmd` cho các lệnh tương ứng.

```bash
npm ci
npm run content:sync
npm run dev
```

1. Mở [localhost:3000](http://localhost:3000), chọn chứng chỉ và mở lab. Kiểm tra mục lục, ảnh, liên kết, code block và cả hai bản ngôn ngữ nếu có. Trang xem trước phần hướng dẫn Markdown chạy độc lập với cluster Kubernetes và tài khoản AWS.
2. Sau mỗi lần sửa, chạy lại `npm run content:sync` rồi tải lại trang. Nếu có lỗi, sửa file và dòng mà lệnh báo. Nếu vừa thêm bài mà bài chưa hiện, kiểm tra `draft` và khởi động lại dev server.
3. Chạy `npm run build` để kiểm tra Static Export. Thư mục `out/` chứa kết quả build.
4. Dùng `git status` để xem các tệp thay đổi, rồi commit README và ảnh liên quan. Khi push vào `main`, mở tab **Actions** trên GitHub và chờ workflow **Deploy Certification Hub to GitHub Pages** hoàn thành. Mở URL Pages từ job deploy, truy cập lại lab và tải lại để kiểm tra liên kết trực tiếp.

Mã nguồn tài liệu nằm trong `content/`. Website tạo `public/learning/` và `out/` từ Markdown khi build.
