import {
  AlertCircle,
  BarChart3,
  BedDouble,
  CalendarCheck,
  CreditCard,
  DollarSign,
  TrendingUp,
  Wrench
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { BookingStatusBadge } from '../components/common/StatusBadges';
import { ErrorState, LoadingState } from '../components/common/StatusStates';
import { SystemStatusBanner } from '../components/common/SystemStatusBanner';
import { adminService } from '../services/adminService';
import { extractApiErrorMessage } from '../services/apiClient';
import { DashboardCharts, DashboardKpis, DashboardPeriod } from '../types';
import { formatVnd, PAYMENT_METHOD_LABEL } from '../utils/formatters';

const PERIOD_LABELS: Record<DashboardPeriod, string> = {
  day: 'Hôm nay',
  week: '7 ngày gần nhất',
  month: 'Tháng này'
};

export function AdminDashboardPage() {
  const currentYear = new Date().getFullYear();
  const [period, setPeriod] = useState<DashboardPeriod>('month');
  const [year, setYear] = useState(currentYear);
  const [kpis, setKpis] = useState<DashboardKpis | null>(null);
  const [charts, setCharts] = useState<DashboardCharts | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [kpiData, chartData] = await Promise.all([
        adminService.getDashboardKpis(period),
        adminService.getDashboardCharts(year)
      ]);
      setKpis(kpiData);
      setCharts(chartData);
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải báo cáo Admin Dashboard.'));
    } finally {
      setLoading(false);
    }
  }, [period, year]);

  useEffect(() => {
    void loadReports();
  }, [loadReports]);

  if (loading) {
    return <LoadingState message="Đang tổng hợp KPI và 6 báo cáo thực tế từ MySQL..." />;
  }

  if (error || !kpis || !charts) {
    return (
      <ErrorState
        message={error || 'Không có dữ liệu thống kê.'}
        onRetry={() => void loadReports()}
      />
    );
  }

  const maxRevenue = Math.max(1, ...charts.monthlyRevenue.map((m) => m.revenue));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
            Tổng quan vận hành thời gian thực
          </span>
          <h1 className="mt-1 text-2xl font-bold text-brown sm:text-3xl">
            Admin Dashboard &amp; Báo Cáo
          </h1>
          <p className="mt-1 text-sm text-brown-muted">
            Số liệu tổng hợp trực tiếp từ MySQL; doanh thu chỉ tính các giao dịch hợp lệ (không cộng giao dịch thất bại/chưa thanh toán).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl border border-brown/15 bg-beige/60 p-1">
            {(['day', 'week', 'month'] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  period === p ? 'bg-brown text-cream' : 'text-brown hover:bg-white/70'
                }`}
              >
                {p === 'day' ? 'Ngày' : p === 'week' ? 'Tuần' : 'Tháng'}
              </button>
            ))}
          </div>

          <select
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
            className="rounded-lg border border-brown/20 bg-white px-3 py-1.5 text-sm font-medium text-brown"
          >
            {[currentYear - 1, currentYear, currentYear + 1].map((y) => (
              <option key={y} value={y}>
                Năm {y}
              </option>
            ))}
          </select>

          <Link to="/admin/calendar">
            <Button variant="gold" size="sm">
              Mở Booking Calendar
            </Button>
          </Link>
        </div>
      </div>

      {/* Room & Booking KPIs */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-brown-muted">
            <span>Tổng phòng / Còn trống</span>
            <BedDouble className="h-4 w-4 text-gold-dark" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-brown">
            {kpis.totalRooms} / <span className="text-emerald-800">{kpis.availableRoomsToday}</span>
          </div>
          <p className="mt-1 text-xs text-brown-muted">
            Đang lưu trú: <strong>{kpis.occupiedRoomsToday}</strong> • Giữ hôm nay:{' '}
            <strong>{kpis.reservedRoomsToday}</strong>
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-brown-muted">
            <span>Booking ({PERIOD_LABELS[period]} / Tổng)</span>
            <CalendarCheck className="h-4 w-4 text-gold-dark" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-brown">
            {kpis.periodBookingsCount ?? kpis.todayBookingsCount} /{' '}
            {kpis.totalBookingsCount ?? kpis.upcomingBookingsCount}
          </div>
          <p className="mt-1 text-xs text-brown-muted">
            Đã xác nhận: <strong className="text-emerald-800">{kpis.confirmedBookingsCount ?? 0}</strong>
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-brown-muted">
            <span>Booking chờ xác nhận</span>
            <TrendingUp className="h-4 w-4 text-amber-700" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-amber-800">
            {kpis.pendingConfirmationCount}
          </div>
          <p className="mt-1 text-xs text-brown-muted">
            Đã hủy: <strong>{kpis.cancelledBookingsCount}</strong> (Tỷ lệ hủy:{' '}
            <strong>{charts.cancellationRatePercent ?? 0}%</strong>)
          </p>
        </Card>

        <Card className="p-4">
          <div className="flex items-center justify-between text-xs text-brown-muted">
            <span>Phòng đang bảo trì</span>
            <Wrench className="h-4 w-4 text-zinc-600" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-zinc-800">
            {kpis.maintenanceRoomsToday}
          </div>
          <p className="mt-1 text-xs text-brown-muted">Khóa khai thác tạm thời</p>
        </Card>
      </div>

      {/* Revenue & Unpaid KPIs */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="border-gold/50 bg-brown text-cream">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-gold">
            <span>Doanh thu ({PERIOD_LABELS[period]})</span>
            <DollarSign className="h-4 w-4" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-cream">
            {formatVnd(kpis.periodRevenue ?? kpis.monthlyRevenue)}
          </div>
          <p className="mt-1 text-xs text-cream/75">
            Hôm nay: <strong>{formatVnd(kpis.todayRevenue)}</strong> (chỉ tính giao dịch hợp lệ).
          </p>
        </Card>

        <Card className="border-gold/40 bg-beige/70">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-brown-muted">
            <span>Doanh thu tháng này</span>
            <BarChart3 className="h-4 w-4 text-gold-dark" />
          </div>
          <div className="mt-2 font-serif text-3xl font-bold text-brown">
            {formatVnd(kpis.monthlyRevenue)}
          </div>
          <p className="mt-1 text-xs text-brown-muted">
            Đã trừ các khoản hoàn tiền hợp lệ phát sinh.
          </p>
        </Card>

        <Card className="border-amber-300 bg-amber-50/70">
          <div className="flex items-center justify-between text-xs uppercase tracking-wider text-amber-900">
            <span>Giao dịch chưa thanh toán</span>
            <AlertCircle className="h-4 w-4 text-amber-700" />
          </div>
          <div className="mt-2 font-serif text-2xl font-bold text-amber-950">
            {kpis.unpaidTransactionsCount ?? 0} giao dịch
          </div>
          <p className="mt-1 text-xs text-amber-900">
            Tổng giá trị chờ thu: <strong>{formatVnd(kpis.unpaidAmount ?? 0)}</strong>
          </p>
        </Card>
      </div>

      {/* Monthly Revenue + Occupancy + Status Distribution */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="text-lg font-bold text-brown">
            Doanh thu &amp; Công suất sử dụng phòng 12 tháng ({charts.year})
          </h2>
          <div className="mt-5 grid grid-cols-12 items-end gap-2 pt-4">
            {charts.monthlyRevenue.map((item, idx) => {
              const occ = charts.monthlyBookingsAndOccupancy[idx];
              const heightPercent = Math.max(4, Math.round((item.revenue / maxRevenue) * 100));
              return (
                <div key={item.month} className="flex flex-col items-center gap-1.5">
                  <div className="text-[10px] font-medium text-brown-muted">
                    {occ?.occupancyRatePercent ?? 0}%
                  </div>
                  <div className="flex h-36 w-full items-end rounded bg-beige/60 p-1">
                    <div
                      title={`Tháng ${item.month}: ${formatVnd(item.revenue)} (${occ?.bookingsCount ?? 0} đơn, công suất ${occ?.occupancyRatePercent ?? 0}%)`}
                      style={{ height: `${heightPercent}%` }}
                      className="w-full rounded bg-brown transition-all hover:bg-gold-dark"
                    />
                  </div>
                  <span className="text-[11px] font-semibold text-brown">T{item.month}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-brown-muted">
            Chiều cao cột: doanh thu thực nhận theo tháng • Phần trăm phía trên: tỷ lệ sử dụng phòng (%).
          </p>
        </Card>

        <Card>
          <h2 className="text-lg font-bold text-brown">Phân bổ trạng thái booking</h2>
          {charts.bookingStatusDistribution.length === 0 ? (
            <p className="mt-4 text-sm text-brown-muted">Chưa có đơn đặt phòng.</p>
          ) : (
            <div className="mt-4 space-y-2.5">
              {charts.bookingStatusDistribution.map((st) => (
                <div
                  key={st.status}
                  className="flex items-center justify-between rounded-lg border border-brown/10 bg-cream/60 px-3 py-2"
                >
                  <BookingStatusBadge status={st.status} />
                  <span className="font-serif text-base font-bold text-brown">{st.count}</span>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Payment Method Breakdown & Room Type Performance */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card>
          <div className="flex items-center gap-2 text-brown">
            <CreditCard className="h-5 w-5 text-gold-dark" />
            <h2 className="text-lg font-bold">Theo phương thức thanh toán</h2>
          </div>
          {(charts.paymentMethodBreakdown ?? []).length === 0 ? (
            <p className="mt-4 text-sm text-brown-muted">Chưa có giao dịch thanh toán thành công.</p>
          ) : (
            <div className="mt-4 space-y-3">
              {charts.paymentMethodBreakdown!.map((pm) => (
                <div
                  key={pm.paymentMethod}
                  className="rounded-xl border border-brown/10 bg-cream/70 p-3 text-sm"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-brown">
                      {PAYMENT_METHOD_LABEL[pm.paymentMethod]}
                    </span>
                    <span className="text-xs font-medium text-brown-muted">
                      {pm.transactionsCount} giao dịch
                    </span>
                  </div>
                  <p className="mt-1 font-serif text-base font-bold text-brown">
                    {formatVnd(pm.netRevenue)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card className="lg:col-span-2">
          <h2 className="text-lg font-bold text-brown">Hiệu quả kinh doanh theo từng loại phòng</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-brown/15 text-xs uppercase text-brown-muted">
                  <th className="py-2 pr-4">Hạng phòng</th>
                  <th className="py-2 pr-4">Số phòng</th>
                  <th className="py-2 pr-4">Lượt đặt hợp lệ</th>
                  <th className="py-2 pr-4">Tổng đêm bán</th>
                  <th className="py-2 text-right">Doanh thu phòng đã thu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brown/10">
                {(charts.roomTypePerformance ?? []).map((rt) => (
                  <tr key={rt.roomTypeId}>
                    <td className="py-2.5 pr-4 font-semibold text-brown">{rt.roomTypeName}</td>
                    <td className="py-2.5 pr-4">{rt.totalPhysicalRooms}</td>
                    <td className="py-2.5 pr-4">{rt.bookingsCount}</td>
                    <td className="py-2.5 pr-4">{rt.bookedNights} đêm</td>
                    <td className="py-2.5 text-right font-serif font-bold text-brown">
                      {formatVnd(rt.settledRoomRevenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>

      <SystemStatusBanner />
    </div>
  );
}
