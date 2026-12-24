# Phòng tranh

App học xem tranh bằng tiếng Việt, cho một người tự học trên iPhone, 5–10 phút mỗi ngày.
Chủ dự án không rành lập trình: giải thích bằng tiếng Việt, lời đơn giản, từng bước.

## Mục tiêu
Sau vài tháng, đứng trước một bức tranh lạ, người học:
- đoán được trường phái, thời kỳ và nói được vì sao
- nhận ra kỹ thuật (sfumato, chiaroscuro, impasto, fresco...)
- hiểu ý nghĩa, biểu tượng, nhớ câu chuyện
- nhớ tên tác phẩm và tác giả

Chưa làm: đăng nhập, máy chủ, mạng xã hội, thanh toán, AI trong app.

## Quy tắc nội dung
- Ảnh: chỉ phạm vi công cộng hoặc CC0, từ Wikimedia Commons hoặc API mở của The Met, Art Institute of Chicago, Cleveland. Lưu link nguồn và giấy phép từng ảnh. Không lấy dữ liệu từ trang Google Arts & Culture.
- Tự viết bằng tiếng Việt, không chép hay dịch nguyên văn. Mỗi bức ít nhất 2 nguồn, ưu tiên trang bảo tàng.
- Không bịa. Mỗi đoạn có `loai`: `du-kien`, `dien-giai` hoặc `giai-thoai`. Chưa kiểm chứng được thì `canKiemTra: true`.
- Đoạn `dien-giai` cần ít nhất một nguồn uy tín hơn Wikipedia: bảo tàng, tạp chí nghiên cứu, sách của nhà nghiên cứu. Tìm không ra thì ghi vào `TIEN-DO.md`.
- Chỉ ghi nguồn đã thật sự mở ra đọc.
- Giọng gần gũi, câu ngắn. Giải thích thuật ngữ ngay lần đầu xuất hiện.
- `ban-mau/` là bản gốc, không sửa.
- Danh sách tranh mới phải được chủ dự án duyệt trước.

## Quyết định kỹ thuật
- PWA: Vite, React, TypeScript. Không backend. Đặt trên GitHub Pages (kho công khai), định tuyến dạng `#/`.
- Nội dung ở `noi-dung/`, mỗi mục một file YAML; tên file là id. Schema: `src/noi-dung/schema.ts`. Thêm một bức mới không phải sửa code.
- Ảnh gốc ở `anh-goc/` (không vào git). `npm run anh` tải về và tạo WebP trong `public/anh/`.
- Dữ liệu học lưu trong IndexedDB, có số phiên bản. Không bao giờ đổi cấu trúc mà thiếu bước chuyển dữ liệu cũ. Không đổi id nội dung đã phát hành.
- Lịch ôn dùng `ts-fsrs`, không tự viết thuật toán. Ngày học bắt đầu lúc 4 giờ sáng, tối đa 15 thẻ mỗi ngày (`src/on-tap/lich.ts`).
- Thẻ chi tiết, tác giả, câu chuyện có hai cách hỏi, đổi theo số lần ôn (`src/on-tap/cau-hoi.ts`). Trò chơi nằm ở `src/tro-choi/`, không ghi vào lịch ôn. Câu mở đầu cũng đúng với bức khác thì ghi `hoiCauMoDau: false` trong file tác phẩm. Chi tiết mà trong tranh có nhiều chỗ cũng đúng tên (hoa, mây, đám đông) thì ghi `timDuoc: false`, để trò Tìm trong tranh không hỏi.
- Tranh "luyện mắt" ở `noi-dung/luyen-mat/`: chỉ để đoán trường phái, không có bài học. `truongPhaiGanDung` và `kyThuatGanDung` là những đáp án cũng nghe có lý, app sẽ không đưa ra làm phương án sai.
- So sánh hai trường phái: `noi-dung/so-sanh/<id>--<id>.yaml`. Mốc thời kỳ để lọc: `noi-dung/thoi-ky.yaml`, các mốc phải nối liền nhau. Trang trường phái và kỹ thuật tự gom tranh ví dụ.
- Họa sĩ không rõ năm sinh–mất: dùng `namChu` thay `nam`. Tranh dân gian không rõ người vẽ: file họa sĩ có `voDanh: true`, app không hỏi tác giả. Tranh không rõ năm: `nam` chỉ có `hienThi`. Năm trước Công nguyên ghi số âm.
- Thêm trường phái mới: cần ít nhất 2 tranh luyện mắt, 1 cặp so sánh, và xem lại `truongPhaiGanDung` của tranh cũ. Thêm kỹ thuật mới: xem lại `kyThuatGanDung` của bài cũ.
- Thời kỳ tính theo năm vẽ xong (`nam.den`).
- Tranh luyện mắt chỉ hiện trong Khám phá sau khi người học đã gặp lúc ôn.
- Đổi cấu trúc dữ liệu học thì sửa cả `src/luu-tru/db.ts` (PHIEN_BAN) và `sao-luu.ts` (PHIEN_BAN_FILE).
- Offline (`src/sw.ts`, `src/ngoai-tuyen/`): khung app và ảnh 480 luôn tải sẵn; ảnh 960 và 1800 chỉ giữ cho bài đã học, đang mở dở và 3 bài kế tiếp. Thay ảnh của một bức đã phát hành thì tăng số trong `KHO_ANH`.
- Bản mới chỉ thay khi người học bấm nút cập nhật hoặc tắt hẳn app; không tự tải lại trang giữa chừng.
- Trình duyệt trong app Claude không chạy được service worker: thử offline bằng bản dựng (`npm run build`) trên Chrome thật, hồ sơ tạm.
- Trang chính (`src/man-hinh/HomNay.tsx`, lớp `.dem`) luôn nền tối. Ảnh lớn cắt quanh chi tiết đầu tiên; muốn chọn chi tiết khác thì ghi `chiTietTrangChinh` trong file tác phẩm.
- Khám phá và các trang con (`KhamPha.tsx`, `ChuDe.tsx`) cũng luôn nền tối. Ảnh của trường phái, kỹ thuật chọn bằng `minhHoa: { tranh, chiTiet }` trong file của mục đó; bỏ trống thì lấy bức đầu tiên trong lộ trình.
- Của tôi (`CuaToi.tsx`, `BucTuong.tsx`) cũng luôn nền tối: mảng tường kéo ngang, xếp tranh bằng `xep-tuong.ts`.
- Ôn tập và bốn trò chơi cũng luôn nền tối: bọc chung bằng lớp `.dem.phong-choi` trong `src/main.tsx`. Cảnh minh họa từng trò ở `PhongTro.tsx`. Chỉ còn trang bài học theo Màu nền sáng/tối.
- Trong trang, một ngón luôn cuộn trang. Phóng và kéo chỉ có trong trình xem phủ kín màn hình.
- Điện thoại 360–430 px trước; vùng chạm ≥ 44 px; có chế độ tối; dùng được với trình đọc màn hình; tôn trọng giảm chuyển động.
- Commit dùng email ẩn danh của GitHub.

## Lệnh
Node nằm ở `~/.local/node/bin` (thêm vào PATH trước khi chạy).
- `npm run dev` chạy thử · `npm test` test · `npm run kiem-tra` kiểm tra nội dung · `npm run build` dựng

## Giai đoạn
Xong mỗi giai đoạn thì dừng để chủ dự án thử trên điện thoại.
1. Khung app, 10 bức mẫu, trang tác phẩm, trình xem
2. Ôn tập, Hôm nay, ~30 tranh luyện mắt (duyệt danh sách trước), yêu thích, ghi chú, xuất/nhập JSON
3. Khám phá, trang trường phái, kỹ thuật, so sánh
4. Offline
5. Thêm nội dung, mỗi đợt 10 bức, tới ~50, có nghệ thuật châu Á

Trước khi báo xong: test, chạy app ở khổ điện thoại, xem ảnh chụp màn hình, commit.

## Mục lục session (`MUC-LUC.md`)
Mỗi session một dòng: ngày bắt đầu, tên session, đã làm gì, mã commit.
- Tự cập nhật, không đợi nhắc. Không biết trước lúc nào session kết thúc, nên cập nhật mỗi khi xong một việc, trước khi báo xong.
- Session chưa có dòng thì thêm vào cuối bảng; có rồi thì sửa chính dòng đó. Không sửa dòng của session khác, vì có thể đang chạy song song.
- Thứ tự: commit phần việc trước, ghi mã commit vào bảng, rồi commit riêng `MUC-LUC.md`. Commit cập nhật mục lục không cần ghi vào bảng.
- Session chỉ hỏi đáp, không đổi gì thì không cần ghi. Có đổi mà chưa commit thì ghi "chưa commit".
- File này chỉ để tra cứu. Đầu chat mới vẫn đọc `TIEN-DO.md`, không cần đọc mục lục.
