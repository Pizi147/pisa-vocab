# Rà soát toàn bộ website — kế hoạch (loại 9)

## Lời thầy
- 25/12/2026 (khoảng 2 giờ 30 sáng giờ VN), nguyên văn: "RÀ SOÁT TOÀN BỘ WEBSITE Ở TẤT CẢ CÁC GÓC NHÌN VÀ XEM CÓ LỖI GÌ KHÔNG, DÙNG THÊM AGENT KHÁC ĐỂ XEM WEBSITE VỚI TƯ CÁCH LÀ NGƯỜI DÙNG Ở TẤT CẢ MỌI NGÓC NGÁCH CỦA WEBSITE, TẤT CẢ MỌI THAO TÁC TẤT CẢ CÁC NÚT, VÀ LÊN KẾ HOẠCH ĐỂ SỬA + NÂNG CẤP WEB"

## Nền
- main sau PR #122 (v197). Đang chạy song song: E (trang em) + T (trang thầy) sửa 18 mục của `docs/ra-soat/2026-12-24-de-xuat-nguoi-dung-thu.md` — rà soát KHÔNG báo lại các mục đó.
- Theo skill `quy-trinh` loại 9: rà → bảng đề xuất giọng người dùng → **thầy duyệt** → chia đợt theo loại 1–7. Không sửa web trong đợt rà.

## Góc nhìn · ai làm · ra
| # | Góc nhìn | Ai | Báo cáo |
|---|---|---|---|
| 1 | Em dùng web (390 sáng / tối, thêm 1366) | 4 agent `nguoi-dung-thu`: vào web & tài khoản · học bộ mới & mọi dạng bài · ôn tập qua nhiều ngày giả + mất mạng / mạng chậm · Tiến độ, Đoán từ, bộ chung, máy tính | `docs/ra-soat/2026-12-25-nguoi-dung-thu-em-<n>.md` |
| 2 | Thầy dùng web (1366, thêm 390) | 4 agent `nguoi-dung-thu`: Tổng quan, chuông, nhắc, bảng lệnh · Lớp & Học sinh · Nội dung (thư mục, bộ, từ, câu, giao) · Tiến độ, báo cáo tuần, Cài đặt, khu game nháp | `docs/ra-soat/2026-12-25-nguoi-dung-thu-thay-<n>.md` |
| 3 | Luồng nút trong code (bấm hai lần, đổi tab giữa chừng, kết quả về muộn ghi đè…) | 2 agent theo skill `click-path-audit` (trang em, trang thầy) | `2026-12-25-click-path-{hoc-sinh,thay}.md` |
| 4 | Lỗi im lặng (hỏng mà báo xong, nuốt lỗi) | agent `silent-failure-hunter` | `2026-12-25-loi-im-lang.md` |
| 5 | Giao diện & dễ dùng (DESIGN.md, WCAG 2.2 AA) | 1 agent theo skill `impeccable` (audit / critique) + `accessibility` | `2026-12-25-giao-dien.md` |
| 6 | Tốc độ (3G + CPU ×6) | điều phối đo, so với 23/12 | `2026-12-25-toc-do.md` |

Mọi agent người dùng: trước khi bấm, kê MỌI nút / ô / liên kết trên các màn của nhóm (đếm trên trang), bấm từng cái ít nhất một lần; cuối báo cáo có bảng phủ nút (đã bấm / chưa bấm được + vì sao).

## Thứ tự
- Đợt A (ngay, không phụ thuộc E / T): 3, 4, 5, 6.
- Đợt B (sau khi gộp E + T): 1, 2 — bấm trên bản mới; thay luôn lượt người dùng thử D3 của kế hoạch E / T. Chạy hai lượt, mỗi lượt 4 agent (mỗi agent một cổng, một thư mục ra).

## Ra cho thầy
- `docs/ra-soat/2026-12-25-de-xuat-gop.md`: gộp, bỏ trùng; mỗi dòng giọng em / thầy · mức (a) sửa luôn / (b) thầy chọn, kèm lời khuyên / (c) để sau · tách **Lỗi** và **Nâng cấp** · ảnh chính gửi trong chat.
- Thầy duyệt → kế hoạch sửa + nâng cấp chia đợt theo loại 1–7 (mockup cho loại 4 / 7 trước khi code).
- Không nhắc: bảo mật, AI soạn câu, App Store.
