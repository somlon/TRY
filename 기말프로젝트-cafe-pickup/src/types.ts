// 도메인 타입과 허용 값 — 역할 · 메뉴 분류 · 주문 상태의 목록은 이 파일 한 곳에서만 정의 (4강 리터럴 유니언)

export type Role = 'CUSTOMER' | 'OWNER';
export type MenuCategory = 'COFFEE' | 'TEA' | 'BEVERAGE' | 'DESSERT';
export type OrderStatus = 'RECEIVED' | 'PREPARING' | 'READY' | 'COMPLETED' | 'CANCELED';

// 값이 허용 값인지 검사하는 타입 가드 — 데이터베이스에는 String으로 저장하므로 Controller가 검사
export function isMenuCategory(value: unknown): value is MenuCategory {
  return value === 'COFFEE' || value === 'TEA' || value === 'BEVERAGE' || value === 'DESSERT';
}

export function isOrderStatus(value: unknown): value is OrderStatus {
  return value === 'RECEIVED' || value === 'PREPARING' || value === 'READY'
    || value === 'COMPLETED' || value === 'CANCELED';
}

// U-2 — 상태별로 허용되는 다음 단계 하나 (COMPLETED · CANCELED는 다음 단계 없음)
export const NEXT_STATUS: Record<OrderStatus, OrderStatus | null> = {
  RECEIVED: 'PREPARING',
  PREPARING: 'READY',
  READY: 'COMPLETED',
  COMPLETED: null,
  CANCELED: null,
};

// 로그인 사용자 — Passport가 req.user에 저장하는 값 (13강 Express.User 선언)
declare global {
  namespace Express {
    interface User {
      id: number;
      email: string;
      name: string;
      role: string;
    }
  }
}

// 경로 매개변수
export interface IdParams { id: string }

// ── 클라이언트가 보낸 값 — 형식을 보장할 수 없으므로 unknown으로 받고 Controller에서 검증
export interface SignupBody { email?: unknown; password?: unknown; name?: unknown }
export interface MenuBody {
  name?: unknown; category?: unknown; price?: unknown; description?: unknown; isAvailable?: unknown;
}
export interface MenuQuery { keyword?: unknown; category?: unknown }
export interface OrderItemBody { menuId?: unknown; quantity?: unknown }
export interface OrderBody { pickupAt?: unknown; request?: unknown; items?: unknown }
export interface OrderQuery { status?: unknown; date?: unknown }
export interface StatusBody { status?: unknown }

// ── 검증을 통과한 값 (Controller → Store)
export interface NewUser { email: string; passwordHash: string; name: string; role: Role }
export interface MenuInput {
  name: string; category: MenuCategory; price: number; description: string; isAvailable: boolean;
}
export interface MenuChanges {
  name?: string; category?: MenuCategory; price?: number; description?: string; isAvailable?: boolean;
}
export interface MenuListOptions { keyword?: string; category?: MenuCategory }
export interface ItemInput { menuId: number; quantity: number; unitPrice: number }
export interface NewOrder {
  pickupAt: Date; request: string; customerId: number; totalPrice: number; items: ItemInput[];
}
export interface OrderChanges {
  pickupAt?: Date; request?: string; totalPrice?: number; items?: ItemInput[];
}
export interface OrderListOptions { customerId?: number; status?: OrderStatus; from?: Date; to?: Date }
