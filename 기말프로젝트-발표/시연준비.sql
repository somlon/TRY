-- 시연 준비 — npm run reset 직후 프로젝트 폴더에서 한 번 실행 (제출 zip에는 넣지 않음)
--   npx prisma db execute --file ..\시연준비.sql      (이 파일을 프로젝트 폴더 바로 바깥에 둔 경우)
-- 결과: 주문은 2026-12-13 오후 1시 시간대의 손님B 주문 5건(#1~#5)만 남음 → 시간대 5/5 가득
--       손님A의 내 주문 목록은 비어 있고, 시연 중 첫 주문이 #6이 된다
-- pickup_at은 UTC로 저장되므로 한국 시각 2026-12-13 13:00 = '2026-12-13 04:00:00'
-- 예전 버전(2030-01-20 12:00 시간대, #7)을 이미 적용한 DB에 실행해도 같은 결과가 된다. 두 번 실행해도 안전

-- ① 시연에 필요 없는 주문 삭제(시드의 12:00 시간대와 시연 시간대 외 전부). 주문 항목은 ON DELETE CASCADE로 함께 삭제
DELETE FROM orders WHERE pickup_at NOT IN ('2030-01-20 03:00:00', '2026-12-13 04:00:00');

-- ② 남은 손님B 주문을 시연 시간대(2026-12-13 13:00)로 옮김
UPDATE orders SET pickup_at = '2026-12-13 04:00:00' WHERE pickup_at = '2030-01-20 03:00:00';

-- ③ 시연 시간대를 5건으로 채움 — 손님B(id 2)의 아메리카노 1잔. 이미 5건 이상이면 추가하지 않음
WITH new_order AS (
  INSERT INTO orders (pickup_at, status, total_price, request, customer_id)
  SELECT '2026-12-13 04:00:00', 'RECEIVED', 3000, '', 2
  WHERE (SELECT count(*) FROM orders WHERE pickup_at = '2026-12-13 04:00:00' AND status <> 'CANCELED') < 5
  RETURNING id
)
INSERT INTO order_items (order_id, menu_id, quantity, unit_price)
SELECT id, 1, 1, 3000 FROM new_order;

-- ④ 번호를 #1~#5로 이어지게 — 새로 넣은 주문(#7 등)을 #5로 바꿈. 주문 항목은 외래키 ON UPDATE CASCADE로 따라감
UPDATE orders SET id = 5
WHERE id > 5
  AND NOT EXISTS (SELECT 1 FROM orders WHERE id = 5)
  AND (SELECT count(*) FROM orders WHERE id > 5) = 1;

-- ⑤ 자동 번호(시퀀스)를 현재 마지막 번호에 맞춤 → 다음 주문은 #6
SELECT setval('orders_id_seq', (SELECT max(id) FROM orders));
