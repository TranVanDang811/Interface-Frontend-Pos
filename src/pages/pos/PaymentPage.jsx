import React, { useEffect, useState, useMemo } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ArrowLeftIcon } from "@heroicons/react/24/solid";

import { createOrder } from "@/features/order/orderThunks";
import { clearCart } from "@/features/posCart/posCartSlice";
import { createPayment, exportInvoice } from "@/features/payment/paymentThunks";
import { findUserByPhone } from "@/features/user/userThunks";
import { showAlert } from "@/features/alert/alertSlice";
import { fetchActiveDiscounts } from "@/features/discount/discountThunks";
import { getErrorMessage } from "@/services/apiErrorHandler";

import CustomerLoyaltySection from "./components/CustomerLoyaltySection";
import VoucherDiscountSection from "./components/VoucherDiscountSection";
import PaymentMethodSelector from "./components/PaymentMethodSelector";
import QuickCashCalculator from "./components/QuickCashCalculator";
import OrderSummaryColumn from "./components/OrderSummaryColumn";
import ThermalInvoiceModal from "@/components/pos/ThermalInvoiceModal";
import AddCustomerPos from "./AddCustomerPos";

export default function PaymentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const { activeDiscounts = [] } = useSelector((state) => state.discount);
  const reduxOrder = useSelector((state) => state.posCart?.items) || [];
  const order = reduxOrder.length > 0 ? reduxOrder : location.state?.order || [];
  const { currentUser, customer } = useSelector((state) => state.user);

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
  const [printModal, setPrintModal] = useState({
    open: false,
    paymentId: null,
    htmlContent: "",
    loading: false,
  });

  // Tải danh sách mã giảm giá khả dụng
  useEffect(() => {
    dispatch(fetchActiveDiscounts());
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
        navigate("/pos");
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [order, customerMoney, totalAfterDiscount, printModal.open, isSubmitting]);

  // Tra cứu SĐT khách hàng
  const handlePhoneChange = (e) => {
    const phone = e.target.value.replace(/\D/g, "");
    setCustomerPhone(phone);
    if (phone.length >= 10) {
      dispatch(findUserByPhone(phone));
    }
  };

  // Áp dụng voucher
  const handleApplyDiscount = (discount) => {
    setAppliedDiscount(discount);
    setVoucherCode(discount.code);
    setVoucherAmount(Number(discount.value) || 0);
    setShowDiscountList(false);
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
      // 1. Tạo đơn hàng
      const orderPayload = {
        userPhone: customerPhone || currentUser?.phone || null,
        discountCode: appliedDiscount?.code || null,
        orderDetails: order.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
          note: item.note || undefined,
        })),
      };

      const orderRes = await dispatch(createOrder(orderPayload)).unwrap();

      // 2. Tạo bản ghi thanh toán với Idempotency Key & Terminal ID để phòng chống thanh toán trùng lặp
      const idempotencyKey =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `PAY-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;

      const terminalId =
        (typeof localStorage !== "undefined" &&
          (localStorage.getItem("pos_terminal_id") || localStorage.getItem("terminalId"))) ||
        "POS_1";

      const paymentPayload = {
        userPhone: customerPhone || null,
        orderId: orderRes.id,
        cashReceived: paymentMethod === "CASH" ? safeCustomerMoney : totalAfterDiscount,
        method: paymentMethod,
        usedPoints: usedPoints,
        note: `POS Payment - ${paymentMethod}`,
        idempotencyKey,
        terminalId,
      };

      const paymentRes = await dispatch(createPayment(paymentPayload)).unwrap();

      dispatch(showAlert({ type: "green", message: "Thanh toán đơn hàng thành công!" }));

      // 3. Mở modal in hóa đơn nhiệt K80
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
    } catch (err) {
      console.error("Payment error:", err);
      dispatch(showAlert({ type: "red", message: getErrorMessage(err, "Thanh toán thất bại. Vui lòng thử lại!") }));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClosePrintModal = () => {
    dispatch(clearCart());
    setPrintModal({ open: false, paymentId: null, htmlContent: "", loading: false });
    navigate("/pos");
  };

  return (
    <div className="flex flex-col lg:flex-row min-h-screen lg:h-screen w-full bg-canvas text-content-primary overflow-y-auto lg:overflow-hidden select-none">
      {/* CỘT TRÁI: KHÁCH HÀNG, VOUCHER, PHƯƠNG THỨC & TIỀN MẶT */}
      <div className="flex-1 min-w-0 p-4 lg:p-6 bg-surface overflow-y-auto border-b lg:border-b-0 lg:border-r border-border">
        {/* Header điều hướng */}
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-border">
          <button
            type="button"
            onClick={() => navigate("/pos")}
            className="flex items-center gap-2 text-sm font-bold text-content-secondary hover:text-brand-600 transition"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>Quay lại POS (Esc)</span>
          </button>
          <h1 className="text-lg sm:text-xl font-bold text-content-primary">
            Thu Ngân & Thanh Toán
          </h1>
          <span className="text-xs text-content-muted font-mono">
            {new Date().toLocaleDateString("vi-VN")}
          </span>
        </div>

        {/* 1. Khách hàng & Điểm tích lũy */}
        <CustomerLoyaltySection
          customerPhone={customerPhone}
          customerName={customerName}
          customer={customer}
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

        {/* 2. Mã giảm giá / Voucher */}
        <VoucherDiscountSection
          voucherCode={voucherCode}
          appliedDiscount={appliedDiscount}
          voucherAmount={voucherAmount}
          activeDiscounts={activeDiscounts}
          showDiscountList={showDiscountList}
          onVoucherCodeChange={(e) => setVoucherCode(e.target.value)}
          onApplyCode={handleApplyCode}
          onSelectDiscount={handleApplyDiscount}
          onRemoveDiscount={handleRemoveDiscount}
          onToggleList={() => setShowDiscountList((prev) => !prev)}
        />

        {/* 3. Phương thức thanh toán */}
        <PaymentMethodSelector
          selectedMethod={paymentMethod}
          onSelectMethod={setPaymentMethod}
        />

        {/* 4. Tiền khách đưa & Tiền thối (Chỉ hiển thị khi thanh toán Tiền mặt) */}
        {paymentMethod === "CASH" && (
          <QuickCashCalculator
            totalAmount={totalAfterDiscount}
            customerMoney={customerMoney}
            onCustomerMoneyChange={setCustomerMoney}
            onQuickAdd={(val) => setCustomerMoney((prev) => (Number(prev) || 0) + val)}
            onSetExact={() => setCustomerMoney(totalAfterDiscount)}
            onClear={() => setCustomerMoney(0)}
          />
        )}
      </div>

      {/* CỘT PHẢI: CHI TIẾT ĐƠN HÀNG & NÚT XÁC NHẬN */}
      <OrderSummaryColumn
        order={order}
        subtotal={subtotal}
        voucherAmount={voucherAmount}
        pointDiscount={pointDiscount}
        totalAfterDiscount={totalAfterDiscount}
        paymentMethod={paymentMethod}
        customerMoney={customerMoney}
        isSubmitting={isSubmitting}
        onConfirmPayment={handlePayment}
      />

      {/* MODAL IN HÓA ĐƠN NHIỆT K80 */}
      <ThermalInvoiceModal
        open={printModal.open}
        htmlContent={printModal.htmlContent}
        loading={printModal.loading}
        paymentId={printModal.paymentId}
        onClose={handleClosePrintModal}
      />

      {/* MODAL THÊM KHÁCH HÀNG MỚI */}
      {showAddCustomerModal && (
        <AddCustomerPos
          onClose={() => setShowAddCustomerModal(false)}
          onCustomerCreated={(newCust) => {
            setShowAddCustomerModal(false);
            if (newCust?.phone) {
              setCustomerPhone(newCust.phone);
              dispatch(findUserByPhone(newCust.phone));
            }
          }}
        />
      )}
    </div>
  );
}
