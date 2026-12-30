import { ArrowLeft, CheckCircle2, CreditCard, Hotel, ShieldCheck } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { useAuth } from '../contexts/AuthContext';
import { extractApiErrorMessage } from '../services/apiClient';
import { bookingService } from '../services/bookingService';
import { BookingQuote, PaymentMethod } from '../types';
import { addDaysIso, formatDateVi, formatVnd, todayIso } from '../utils/formatters';

export function BookingCheckoutPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const initialRoomIds = useMemo(() => {
    const raw = searchParams.get('roomIds') || '';
    return raw
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isInteger(n) && n > 0);
  }, [searchParams]);

  const [roomIds, setRoomIds] = useState<number[]>(initialRoomIds);
  const [checkIn, setCheckIn] = useState(searchParams.get('checkIn') || addDaysIso(todayIso(), 1));
  const [checkOut, setCheckOut] = useState(
    searchParams.get('checkOut') || addDaysIso(todayIso(), 3)
  );
  const [adultsCount, setAdultsCount] = useState(Number(searchParams.get('adults') || 2));
  const [childrenCount, setChildrenCount] = useState(Number(searchParams.get('children') || 0));

  const [guestName, setGuestName] = useState(user?.fullName || '');
  const [guestEmail, setGuestEmail] = useState(user?.email || '');
  const [guestPhone, setGuestPhone] = useState(user?.phone || '');
  const [specialRequests, setSpecialRequests] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PAY_AT_HOTEL');
  const [policyAccepted, setPolicyAccepted] = useState(false);

  const [quote, setQuote] = useState<BookingQuote | null>(null);
  const [loadingQuote, setLoadingQuote] = useState(true);
  const [quoteError, setQuoteError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  useEffect(() => {
    if (user) {
      setGuestName((prev) => prev || user.fullName);
      setGuestEmail((prev) => prev || user.email);
      setGuestPhone((prev) => prev || user.phone || '');
    }
  }, [user]);

  const fetchQuote = useCallback(async () => {
    if (roomIds.length === 0) {
      setQuoteError('Chưa có phòng nào được chọn để đặt.');
      setLoadingQuote(false);
      return;
    }

    setLoadingQuote(true);
    setQuoteError('');
    try {
      const data = await bookingService.getQuote({
        roomIds,
        checkIn,
        checkOut,
        adultsCount,
        childrenCount
      });
      setQuote(data);
    } catch (err) {
      setQuoteError(extractApiErrorMessage(err, 'Không thể tính báo giá phòng.'));
      setQuote(null);
    } finally {
      setLoadingQuote(false);
    }
  }, [adultsCount, checkIn, checkOut, childrenCount, roomIds]);

  useEffect(() => {
    void fetchQuote();
  }, [fetchQuote]);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');

    if (!policyAccepted) {
      setSubmitError('Bạn cần xác nhận đã đọc và đồng ý với chính sách đặt, hủy và hoàn tiền.');
      return;
    }

    setSubmitting(true);
    try {
      const created = await bookingService.createBooking({
        roomIds,
        checkIn,
        checkOut,
        adultsCount,
        childrenCount,
        guestName: guestName.trim(),
        guestEmail: guestEmail.trim(),
        guestPhone: guestPhone.trim(),
        paymentMethod,
        policyAccepted: true,
        specialRequests: specialRequests.trim() || undefined
      });

      if (paymentMethod === 'VNPAY') {
        try {
          const vnpay = await bookingService.createVnpayUrl(created.bookingCode);
          if (vnpay.mode === 'SANDBOX_SIMULATOR') {
            const parsed = new URL(vnpay.paymentUrl);
            navigate(`${parsed.pathname}${parsed.search}`, { replace: true });
          } else {
            window.location.href = vnpay.paymentUrl;
          }
          return;
        } catch {
          navigate(`/payment/${created.bookingCode}`, { replace: true });
          return;
        }
      }

      navigate(`/payment/${created.bookingCode}`, { replace: true });
    } catch (err) {
      setSubmitError(extractApiErrorMessage(err, 'Không thể tạo đơn đặt phòng. Vui lòng thử lại.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/rooms"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-brown hover:text-gold-dark"
      >
        <ArrowLeft className="h-4 w-4" />
        Quay lại chọn phòng
      </Link>

      <div>
        <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
          Bước xác nhận minh bạch
        </span>
        <h1 className="mt-1 text-3xl font-bold text-brown">Hoàn Tất Đặt Phòng</h1>
        <p className="mt-1 text-sm text-brown-muted">
          Toàn bộ giá phòng, thuế VAT và phí dịch vụ được hệ thống tính toán chính xác trước khi xác nhận.
        </p>
      </div>

      <IllustrativeNotice />

      {loadingQuote ? (
        <LoadingState message="Đang kiểm tra lịch trống & tính báo giá từ máy chủ..." />
      ) : quoteError || !quote ? (
        <ErrorState
          message={quoteError || 'Không thể tải báo giá đặt phòng.'}
          onRetry={() => void fetchQuote()}
        />
      ) : (
        <form onSubmit={(e) => void handleConfirmBooking(e)} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
          {/* Left Form */}
          <div className="space-y-6 lg:col-span-2">
            {!quote.isAvailable && (
              <div
                role="alert"
                className="rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-900"
              >
                Rất tiếc, một hoặc nhiều phòng bạn chọn vừa có người đặt/khóa lịch trong khoảng ngày{' '}
                <strong>
                  {formatDateVi(checkIn)} – {formatDateVi(checkOut)}
                </strong>
                . Vui lòng đổi ngày hoặc chọn phòng khác.
              </div>
            )}

            {/* Stay Dates & Guests */}
            <Card>
              <h2 className="text-lg font-bold text-brown">1. Thông tin lưu trú</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold text-brown">Ngày nhận phòng</label>
                  <input
                    type="date"
                    min={todayIso()}
                    value={checkIn}
                    onChange={(e) => {
                      const val = e.target.value;
                      setCheckIn(val);
                      if (checkOut <= val) setCheckOut(addDaysIso(val, 1));
                    }}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">Ngày trả phòng</label>
                  <input
                    type="date"
                    min={addDaysIso(checkIn, 1)}
                    value={checkOut}
                    onChange={(e) => setCheckOut(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">Số người lớn</label>
                  <input
                    type="number"
                    min={1}
                    max={20}
                    value={adultsCount}
                    onChange={(e) => setAdultsCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">Số trẻ em</label>
                  <input
                    type="number"
                    min={0}
                    max={20}
                    value={childrenCount}
                    onChange={(e) => setChildrenCount(Number(e.target.value))}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </Card>

            {/* Guest Info */}
            <Card>
              <h2 className="text-lg font-bold text-brown">2. Thông tin người nhận phòng</h2>
              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-brown">
                    Họ và tên khách lưu trú <span className="text-red-700">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    minLength={2}
                    value={guestName}
                    onChange={(e) => setGuestName(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">
                    Email nhận xác nhận <span className="text-red-700">*</span>
                  </label>
                  <input
                    type="email"
                    required
                    value={guestEmail}
                    onChange={(e) => setGuestEmail(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-brown">
                    Số điện thoại liên hệ <span className="text-red-700">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    minLength={8}
                    maxLength={20}
                    value={guestPhone}
                    onChange={(e) => setGuestPhone(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-brown">
                    Yêu cầu đặc biệt (tùy chọn)
                  </label>
                  <textarea
                    rows={2}
                    maxLength={1000}
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="Ví dụ: Nhận phòng trễ sau 18:00, phòng yên tĩnh..."
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
              </div>
            </Card>

            {/* Payment Method */}
            <Card>
              <h2 className="text-lg font-bold text-brown">3. Phương thức thanh toán</h2>
              <p className="mt-1 text-xs text-brown-muted">
                Hệ thống không thu thập hay lưu trữ số thẻ ngân hàng hoặc mã CVV trên máy chủ khách sạn.
              </p>

              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    paymentMethod === 'PAY_AT_HOTEL'
                      ? 'border-gold-dark bg-gold-soft/50'
                      : 'border-brown/15 bg-white hover:bg-beige/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'PAY_AT_HOTEL'}
                    onChange={() => setPaymentMethod('PAY_AT_HOTEL')}
                    className="mt-1"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-brown">
                      <Hotel className="h-4 w-4 text-gold-dark" />
                      Thanh toán tại khách sạn
                    </div>
                    <p className="mt-1 text-xs text-brown-muted">
                      Đơn chuyển sang trạng thái Chờ xác nhận (PENDING_CONFIRMATION) và thanh toán khi nhận phòng.
                    </p>
                  </div>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                    paymentMethod === 'VNPAY'
                      ? 'border-gold-dark bg-gold-soft/50'
                      : 'border-brown/15 bg-white hover:bg-beige/40'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === 'VNPAY'}
                    onChange={() => setPaymentMethod('VNPAY')}
                    className="mt-1"
                  />
                  <div>
                    <div className="flex items-center gap-1.5 font-semibold text-brown">
                      <CreditCard className="h-4 w-4 text-gold-dark" />
                      Thanh toán trực tuyến VNPay
                    </div>
                    <p className="mt-1 text-xs text-brown-muted">
                      Giữ phòng 15 phút để hoàn tất giao dịch qua cổng VNPay (chỉ xác nhận sau callback IPN).
                    </p>
                  </div>
                </label>
              </div>
            </Card>

            {/* Policy Disclosure & Acceptance */}
            <Card className="bg-beige/40">
              <div className="flex items-center gap-2 font-bold text-brown">
                <ShieldCheck className="h-5 w-5 text-gold-dark" />
                4. Chính sách đặt phòng, hủy phòng &amp; hoàn tiền
              </div>
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-brown-muted">
                <li>• <strong>Đặt phòng:</strong> {quote.policies.booking}</li>
                <li>• <strong>Hủy phòng:</strong> {quote.policies.cancellation}</li>
                <li>• <strong>Hoàn tiền:</strong> {quote.policies.refund}</li>
              </ul>

              <label className="mt-4 flex items-start gap-2.5 rounded-lg border border-brown/15 bg-white p-3 text-sm text-brown">
                <input
                  type="checkbox"
                  checked={policyAccepted}
                  onChange={(e) => setPolicyAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 rounded border-brown/30 text-brown"
                />
                <span>
                  Tôi đã kiểm tra đầy đủ chi tiết giá, thuế, phụ phí và đồng ý với chính sách đặt, hủy và hoàn tiền công khai của khách sạn.
                </span>
              </label>
            </Card>
          </div>

          {/* Right: Itemized Summary */}
          <div>
            <Card className="sticky top-24 border-gold/50">
              <h2 className="font-serif text-xl font-bold text-brown">Chi Tiết Báo Giá</h2>
              <p className="mt-1 text-xs text-brown-muted">
                {formatDateVi(quote.checkInDate)} → {formatDateVi(quote.checkOutDate)} ({quote.nightsCount} đêm)
              </p>

              <div className="mt-4 space-y-3 border-b border-brown/10 pb-4">
                {quote.rooms.map((line) => (
                  <div
                    key={line.roomId}
                    className="flex items-start justify-between gap-2 rounded-lg bg-cream p-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-brown">
                        Phòng {line.roomCode} ({line.roomTypeName})
                      </p>
                      <p className="text-xs text-brown-muted">
                        {formatVnd(line.pricePerNight)} × {quote.nightsCount} đêm
                      </p>
                      {quote.rooms.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setRoomIds((prev) => prev.filter((id) => id !== line.roomId))}
                          className="mt-1 text-[11px] font-medium text-red-700 hover:underline"
                        >
                          Bỏ phòng này
                        </button>
                      )}
                    </div>
                    <span className="font-semibold text-brown">{formatVnd(line.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="mt-4 space-y-2 text-sm">
                <div className="flex justify-between text-brown-muted">
                  <span>Tiền phòng tạm tính</span>
                  <span>{formatVnd(quote.roomSubtotal)}</span>
                </div>
                <div className="flex justify-between text-brown-muted">
                  <span>Thuế VAT</span>
                  <span>{formatVnd(quote.taxAmount)}</span>
                </div>
                <div className="flex justify-between text-brown-muted">
                  <span>Phí dịch vụ &amp; phụ phí</span>
                  <span>{formatVnd(quote.surchargeAmount)}</span>
                </div>
                <div className="flex justify-between border-t border-brown/15 pt-3 text-base font-bold text-brown">
                  <span>Tổng thanh toán</span>
                  <span className="font-serif text-xl">{formatVnd(quote.totalAmount)}</span>
                </div>
              </div>

              {submitError && (
                <div
                  role="alert"
                  className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-800"
                >
                  {submitError}
                </div>
              )}

              <Button
                type="submit"
                variant="gold"
                className="mt-5 w-full py-3"
                disabled={!quote.isAvailable || submitting}
              >
                <CheckCircle2 className="h-4 w-4" />
                {submitting
                  ? 'Đang giữ phòng & tạo đơn...'
                  : paymentMethod === 'VNPAY'
                    ? 'Xác nhận & Thanh toán VNPay'
                    : 'Xác nhận đặt phòng'}
              </Button>
            </Card>
          </div>
        </form>
      )}
    </div>
  );
}
