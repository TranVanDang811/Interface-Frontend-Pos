import React, { useEffect, useState, useMemo, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";

import { createOrder } from "@/features/order/orderThunks";
import { clearCart } from "@/features/posCart/posCartSlice";
import { createPayment, exportInvoice } from "@/features/payment/paymentThunks";
import { findUserByPhone } from "@/features/user/userThunks";
import { clearCustomer } from "@/features/user/userSlice";
import { showAlert } from "@/features/alert/alertSlice";
import { fetchActiveDiscounts } from "@/features/discount/discountThunks";
import { fetchCurrentShift } from "@/features/shift/shiftThunks";
import { getErrorMessage } from "@/services/apiErrorHandler";
import { getPosTerminalId, setPosTerminalId } from "@/utils/posTerminal";
import PosTerminalBadge from "@/components/pos/PosTerminalBadge";

import CustomerLoyaltySection from "./components/CustomerLoyaltySection";
import VoucherDiscountSection from "./components/VoucherDiscountSection";
import PaymentMethodSelector from "./components/PaymentMethodSelector";
import QuickCashCalculator from "./components/QuickCashCalculator";
import BankQrPaymentBox from "./components/BankQrPaymentBox";
import OrderSummaryColumn from "./components/OrderSummaryColumn";
import ThermalInvoiceModal from "@/components/pos/ThermalInvoiceModal";
import AddCustomerPos from "./AddCustomerPos";

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { activeDiscounts = [], activeLoading: activeDiscountsLoading = false } = useSelector((state) => state.discount);
  const reduxOrder = useSelector((state) => state.posCart?.items) || [];
  const order = reduxOrder.length > 0 ? reduxOrder : location.state?.order || [];
  const { currentUser, customer } = useSelector((state) => state.user);
  const { currentShift } = useSelector((state) => state.shift);
  const activeTerminalId = currentShift?.terminalId || getPosTerminalId();
  const shiftCode = currentShift?.shiftCode || sessionStorage.getItem("shiftCode");

  // Customer & Loyalty state
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [usedPoints, setUsedPoints] = useState(0);
  const [pointError, setPointError] = useState("");
  const [showAddCustomerModal, setShowAddCustomerModal] = useState(false);

  // Voucher / Discount state
  const [voucherCode, setVoucherCode] = useState("");
  const [appliedDiscount, setAppliedDiscount] = useState(null);
  const [voucherAmount, setVoucherAmount] = useState(0);
  const [showDiscountList, setShowDiscountList] = useState(false);

  // Payment Method & Cash State
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [customerMoney, setCustomerMoney] = useState(0);

  // Submission & Thermal Print Modal
  const [isSubmitting, setIsSubmitting] = useState(false);
  const pendingOrderRef = useRef({ orderSignature: null, orderId: null, paymentSignature: null, idempotencyKey: null });
  const [printModal, setPrintModal] = useState({
    open: false,
    paymentId: null,
    htmlContent: "",
    loading: false,
  });

  // Tải danh sách mã giảm giá & thông tin ca/quầy POS hiện tại
  useEffect(() => {
    dispatch(fetchActiveDiscounts());
    const tabTerminal = getPosTerminalId();
    if (!currentShift || currentShift.terminalId !== tabTerminal) {
      dispatch(fetchCurrentShift(tabTerminal));
    }
  }, [dispatch]);

  // Tự động điền tên khi tìm thấy khách hàng
  useEffect(() => {
    if (customer) {
      setCustomerName(customer.fullName || "");
    }
  }, [customer]);

  // Tính toán số tiền
  const subtotal = useMemo(() => {
    return order.reduce((sum, item) => {
      const price = Number(item.price) || 0;
      const qty = Number(item.quantity) || 1;
      return sum + price * qty;
    }, 0);
  }, [order]);

  const subtotalAfterVoucher = Math.max(0, subtotal - voucherAmount);
  const pointDiscount = Number(usedPoints) || 0;
  const totalAfterDiscount = Math.max(0, subtotalAfterVoucher - pointDiscount);
  const maxAvailablePoints = customer?.customerProfile?.loyaltyPoints || 0;

  // Auto-fill customer money when non-cash method is selected
  useEffect(() => {
    if (paymentMethod !== "CASH") {
      setCustomerMoney(totalAfterDiscount);
    }
  }, [paymentMethod, totalAfterDiscount]);

  // Phím tắt bàn phím F4 để thanh toán, Esc để quay lại POS
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (printModal.open) return;
      if (e.key === "F4") {
        e.preventDefault();
        handlePayment();
      } else if (e.key === "Escape") {
        e.preventDefault();
        if (showDiscountList) {
          setShowDiscountList(false);
          return;
        }
        if (showAddCustomerModal) {
          setShowAddCustomerModal(false);
          return;
        }
        navigate("/pos");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, customerMoney, totalAfterDiscount, printModal.open, isSubmitting, showDiscountList, showAddCustomerModal]);

  // Tra cứu SĐT khách hàng
  const handlePhoneChange = (e) => {
    const phone = e.target.value.replace(/\D/g, "");
    setCustomerPhone(phone);
    if (phone.length >= 10) {
      dispatch(findUserByPhone(phone));
    } else {
      dispatch(clearCustomer());
      setCustomerName("");
      setUsedPoints(0);
      setPointError("");
    }
  };

  // Áp dụng voucher
  const handleApplyDiscount = (discount) => {
    const discountVal = Math.min(subtotal, Math.max(0, Number(discount.value) || 0));
    setAppliedDiscount(discount);
    setVoucherCode(discount.code);
    setVoucherAmount(discountVal);
    const nextSubtotalAfterVoucher = Math.max(0, subtotal - discountVal);
    if ((Number(usedPoints) || 0) > nextSubtotalAfterVoucher) {
      setUsedPoints(nextSubtotalAfterVoucher);
      setPointError("");
    }
    setShowDiscountList(false);
  };

  const handleOpenVoucherList = () => {
    setShowDiscountList(true);
    dispatch(fetchActiveDiscounts());
  };

  const handleToggleVoucherList = () => {
    setShowDiscountList((prev) => {
      const next = !prev;
      if (next) {
        dispatch(fetchActiveDiscounts());
      }
      return next;
    });
  };

  const handleApplyCode = () => {
    const found = activeDiscounts.find(
      (d) => d.code?.toUpperCase() === voucherCode.trim().toUpperCase()
    );
    if (found) {
      handleApplyDiscount(found);
    } else {
      dispatch(showAlert({ type: "orange", message: "Mã giảm giá không tồn tại hoặc đã hết hạn!" }));
    }
  };

  const handleRemoveDiscount = () => {
    setAppliedDiscount(null);
    setVoucherCode("");
    setVoucherAmount(0);
  };

  // Điểm tích lũy
  const handlePointChange = (val) => {
    const num = Math.max(0, parseInt(val, 10) || 0);
    if (num > maxAvailablePoints) {
      setPointError(`Khách chỉ có tối đa ${maxAvailablePoints.toLocaleString()} điểm`);
      setUsedPoints(maxAvailablePoints);
    } else if (num > subtotalAfterVoucher) {
      setPointError("Điểm không thể vượt quá giá trị đơn hàng sau khi trừ voucher");
      setUsedPoints(subtotalAfterVoucher);
    } else {
      setPointError("");
      setUsedPoints(num);
    }
  };

  const handleUseMaxPoints = () => {
    const maxCanUse = Math.min(maxAvailablePoints, subtotalAfterVoucher);
    setUsedPoints(maxCanUse);
    setPointError("");
  };

  // Xử lý xác nhận thanh toán
  const handlePayment = async () => {
    if (isSubmitting) return;
    if (order.length === 0) {
      dispatch(showAlert({ type: "red", message: "Giỏ hàng trống. Vui lòng quay lại POS chọn món!" }));
      return;
    }

    const safeCustomerMoney = Number(customerMoney) || 0;
    if (paymentMethod === "CASH" && safeCustomerMoney < totalAfterDiscount) {
      dispatch(
        showAlert({
          type: "red",
          message: `Số tiền khách đưa chưa đủ! Thiếu ${(totalAfterDiscount - safeCustomerMoney).toLocaleString()} đ`,
        })
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const resolvedTerminalId = setPosTerminalId(activeTerminalId);
      const orderPayload = {
        userPhone: customerPhone || null,
        discountCode: appliedDiscount?.code || null,
        terminalId: resolvedTerminalId,
        orderDetails: order.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          note: item.note || undefined,
        })),
      };

      const orderSignature = JSON.stringify(orderPayload);
      let orderId =
        pendingOrderRef.current.orderSignature === orderSignature
          ? pendingOrderRef.current.orderId
          : null;

      // 1. Tạo đơn hàng gắn với quầy POS (tái sử dụng nếu thử thanh toán lại cùng đơn)
      if (!orderId) {
        const orderRes = await dispatch(createOrder(orderPayload)).unwrap();
        orderId = orderRes.id;
        pendingOrderRef.current = {
          orderSignature,
          orderId,
          paymentSignature: null,
          idempotencyKey: null,
        };
      }

      // 2. Tạo bản ghi thanh toán với Idempotency Key ổn định qua các lần retry cùng payload
      const paymentSignature = JSON.stringify({
        orderId,
        userPhone: customerPhone || null,
        cashReceived: paymentMethod === "CASH" ? safeCustomerMoney : totalAfterDiscount,
        method: paymentMethod,
        usedPoints,
        terminalId: resolvedTerminalId,
      });

      let idempotencyKey =
        pendingOrderRef.current.paymentSignature === paymentSignature
          ? pendingOrderRef.current.idempotencyKey
          : null;
      if (!idempotencyKey) {
        idempotencyKey =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `PAY-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
        pendingOrderRef.current.paymentSignature = paymentSignature;
        pendingOrderRef.current.idempotencyKey = idempotencyKey;
      }

      const terminalLabel = resolvedTerminalId === "POS_2" ? "POS 2" : "POS 1";

      const paymentPayload = {
        userPhone: customerPhone || null,
        orderId,
        cashReceived: paymentMethod === "CASH" ? safeCustomerMoney : totalAfterDiscount,
        method: paymentMethod,
        usedPoints: usedPoints,
        note: `POS Payment (${terminalLabel}) - ${paymentMethod}`,
        idempotencyKey,
        terminalId: resolvedTerminalId,
      };

      const paymentRes = await dispatch(createPayment(paymentPayload)).unwrap();
      pendingOrderRef.current = { orderSignature: null, orderId: null, paymentSignature: null, idempotencyKey: null };

      dispatch(showAlert({ type: "green", message: "Thanh toán đơn hàng thành công!" }));

      // 3. Mở modal in hóa đơn nhiệt K80 (dùng ngay HTML backend trả về, fallback API nếu thiếu)
      if (paymentRes?.invoiceHtml) {
        setPrintModal({
          open: true,
          paymentId: paymentRes.id,
          htmlContent: paymentRes.invoiceHtml,
          loading: false,
        });
      } else {
        setPrintModal({
          open: true,
          paymentId: paymentRes.id,
          htmlContent: "",
          loading: true,
        });

        const invoiceRes = await dispatch(exportInvoice(paymentRes.id));
        setPrintModal({
          open: true,
          paymentId: paymentRes.id,
          htmlContent: invoiceRes.payload || "",
          loading: false,
        });
      }
    } catch (err) {
      console.error("Payment error:", err);
      dispatch(showAlert({ type: "red", message: getErrorMessage(err, "Thanh toán thất bại. Vui lòng thử lại!") }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClosePrintModal = () => {
    pendingOrderRef.current = { orderSignature: null, orderId: null, paymentSignature: null, idempotencyKey: null };
    dispatch(clearCart());
    dispatch(clearCustomer());
    setPrintModal({ open: false, paymentId: null, htmlContent: "", loading: false });
    navigate("/pos");
  };

  return (
    <div className="min-h-screen min-h-[100dvh] w-full bg-canvas text-content-primary select-none flex flex-col">
      {!printModal.open && (
        <>
          {/* HEADER ĐIỀU HƯỚNG GỌN GÀNG */}
          <header className="w-full bg-surface border-b border-border px-4 sm:px-6 py-3 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate("/pos")}
            className="h-11 px-4 rounded-xl bg-canvas-subtle dark:bg-[#2F2620] hover:bg-brand-50 dark:hover:bg-[#3A2F28] border border-border-strong text-sm font-bold text-content-primary transition flex items-center gap-2 cursor-pointer active:scale-95"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Quay lại POS (Esc)</span>
          </button>

          <div className="flex items-center gap-2.5">
            <h1 className="text-lg sm:text-xl font-black text-content-primary tracking-tight">
              Thu Ngân & Thanh Toán
            </h1>
            <PosTerminalBadge terminalId={activeTerminalId} size="md" />
          </div>

          <div className="flex items-center gap-2 text-xs text-content-secondary font-mono">
            {shiftCode && (
              <span className="px-2.5 py-1 rounded-lg bg-canvas-subtle border border-border text-content-secondary font-semibold">
                {shiftCode}
              </span>
            )}
            <span>{new Date().toLocaleDateString("vi-VN")}</span>
          </div>
        </div>
      </header>

      {/* BỐ CỤC POS WIDESCREEN: TRÁI NHẬP THANH TOÁN & ƯU ĐÃI / PHẢI CHỐT BILL */}
      <main className="flex-1 w-full max-w-7xl mx-auto p-4 sm:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-start">
          {/* CỘT TRÁI (7/12): PHƯƠNG THỨC, TIỀN KHÁCH ĐƯA, KHÁCH HÀNG & VOUCHER */}
          <div className="lg:col-span-7 space-y-5 min-w-0">
            <div className="bg-surface rounded-2xl border border-border p-5 sm:p-6 shadow-2xs space-y-5">
              <PaymentMethodSelector
                selectedMethod={paymentMethod}
                onSelectMethod={setPaymentMethod}
              />

              {paymentMethod === "CASH" ? (
                <QuickCashCalculator
                  totalAmount={totalAfterDiscount}
                  customerMoney={customerMoney}
                  onCustomerMoneyChange={setCustomerMoney}
                  onQuickAdd={(val) => setCustomerMoney((prev) => (Number(prev) || 0) + val)}
                  onSetExact={() => setCustomerMoney(totalAfterDiscount)}
                  onClear={() => setCustomerMoney(0)}
                />
              ) : paymentMethod === "BANK_TRANSFER" ? (
                <BankQrPaymentBox
                  amount={totalAfterDiscount}
                  terminalLabel={activeTerminalId || "POS"}
                  orderCode={shiftCode || ""}
                />
              ) : (
                <div className="pt-5 border-t border-border">
                  <div className="rounded-xl bg-canvas-subtle/80 border border-border p-4 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-sm font-bold text-content-primary">
                        Thanh toán không tiền mặt
                      </div>
                      <p className="text-xs text-content-secondary mt-0.5">
                        Hệ thống tự điền đúng số tiền cần thu theo kênh đã chọn.
                      </p>
                    </div>
                    <div className="text-lg sm:text-xl font-mono font-black text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {totalAfterDiscount.toLocaleString()} đ
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
              <div className="bg-surface rounded-2xl border border-border shadow-2xs overflow-hidden">
                <CustomerLoyaltySection
                  customerPhone={customerPhone}
                  customerName={customerName}
                  customer={customer}
                  currentUser={currentUser}
                  usedPoints={usedPoints}
                  pointError={pointError}
                  maxAvailablePoints={maxAvailablePoints}
                  subtotalAfterVoucher={subtotalAfterVoucher}
                  onPhoneChange={handlePhoneChange}
                  onNameChange={(e) => setCustomerName(e.target.value)}
                  onPointChange={handlePointChange}
                  onUseMaxPoints={handleUseMaxPoints}
                  onOpenAddCustomer={() => setShowAddCustomerModal(true)}
                />
              </div>

              <div className="relative bg-surface rounded-2xl border border-border shadow-2xs">
                <VoucherDiscountSection
                  voucherCode={voucherCode}
                  appliedDiscount={appliedDiscount}
                  voucherAmount={voucherAmount}
                  activeDiscounts={activeDiscounts}
                  activeLoading={activeDiscountsLoading}
                  showDiscountList={showDiscountList}
                  onVoucherCodeChange={(e) => setVoucherCode(e.target.value)}
                  onApplyCode={handleApplyCode}
                  onSelectDiscount={handleApplyDiscount}
                  onRemoveDiscount={handleRemoveDiscount}
                  onToggleList={handleToggleVoucherList}
                  onOpenList={handleOpenVoucherList}
                  onCloseList={() => setShowDiscountList(false)}
                />
              </div>
            </div>
          </div>

          {/* CỘT PHẢI (5/12): BẢNG TỔNG KẾT & NÚT CHỐT THANH TOÁN */}
          <div className="lg:col-span-5 lg:sticky lg:top-[84px] min-w-0">
            <OrderSummaryColumn
              order={order}
              subtotal={subtotal}
              voucherAmount={voucherAmount}
              appliedVoucherCode={appliedDiscount?.code || ""}
              pointDiscount={pointDiscount}
              totalAfterDiscount={totalAfterDiscount}
              paymentMethod={paymentMethod}
              customerMoney={customerMoney}
              customerName={customerName}
              isSubmitting={isSubmitting}
              onConfirmPayment={handlePayment}
            />
          </div>
        </div>
      </main>
        </>
      )}

      {/* MODAL IN HÓA ĐƠN NHIỆT K80 */}
      <ThermalInvoiceModal
        open={printModal.open}
        htmlContent={printModal.htmlContent}
        loading={printModal.loading}
        paymentId={printModal.paymentId}
        terminalId={activeTerminalId}
        shiftCode={shiftCode}
        onClose={handleClosePrintModal}
      />

      {/* MODAL THÊM KHÁCH HÀNG MỚI */}
      {showAddCustomerModal && (
        <AddCustomerPos
          isModal={true}
          initialPhone={customerPhone}
          onClose={() => setShowAddCustomerModal(false)}
          onSuccess={(newCust) => {
            setShowAddCustomerModal(false);
            if (newCust?.phone) {
              setCustomerPhone(newCust.phone);
              setCustomerName(newCust.fullName || newCust.username || "");
              dispatch(findUserByPhone(newCust.phone));
            }
          }}
        />
      )}
    </div>
  );
}
