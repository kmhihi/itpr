import { ImagePlus, Plus, Search, Star, Trash2, Upload, Wrench } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { IllustrativeNotice } from '../components/common/IllustrativeNotice';
import { RoomStatusBadge } from '../components/common/StatusBadges';
import { LoadingState } from '../components/common/StatusStates';
import { adminService } from '../services/adminService';
import { extractApiErrorMessage } from '../services/apiClient';
import { roomService } from '../services/roomService';
import { AdminRoomItem, RoomImageItem, RoomStatus, RoomTypeInfo } from '../types';
import { formatVnd, resolveImageUrl } from '../utils/formatters';

export function AdminRoomsPage() {
  const [tab, setTab] = useState<'ROOMS' | 'TYPES' | 'IMAGES'>('ROOMS');
  const [rooms, setRooms] = useState<AdminRoomItem[]>([]);
  const [roomTypes, setRoomTypes] = useState<RoomTypeInfo[]>([]);
  const [roomSearch, setRoomSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Create / Edit Room modal
  const [roomModalOpen, setRoomModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<AdminRoomItem | null>(null);
  const [roomCode, setRoomCode] = useState('');
  const [roomTypeId, setRoomTypeId] = useState(1);
  const [floor, setFloor] = useState(1);
  const [customPrice, setCustomPrice] = useState('');
  const [roomStatus, setRoomStatus] = useState<RoomStatus>('ACTIVE');
  const [roomNotes, setRoomNotes] = useState('');
  const [savingRoom, setSavingRoom] = useState(false);

  // Discontinue confirmation
  const [discontinueTarget, setDiscontinueTarget] = useState<AdminRoomItem | null>(null);
  const [discontinuing, setDiscontinuing] = useState(false);

  // Create / Edit RoomType modal (full fields)
  const [typeModalOpen, setTypeModalOpen] = useState(false);
  const [editingType, setEditingType] = useState<RoomTypeInfo | null>(null);
  const [typeName, setTypeName] = useState('');
  const [typeSlug, setTypeSlug] = useState('');
  const [typeDescription, setTypeDescription] = useState('');
  const [typeBasePrice, setTypeBasePrice] = useState('');
  const [typeTaxRate, setTypeTaxRate] = useState('10');
  const [typeServiceRate, setTypeServiceRate] = useState('5');
  const [typeMaxAdults, setTypeMaxAdults] = useState('2');
  const [typeMaxChildren, setTypeMaxChildren] = useState('1');
  const [typeMaxGuests, setTypeMaxGuests] = useState('2');
  const [typeBedCount, setTypeBedCount] = useState('1');
  const [typeBedDesc, setTypeBedDesc] = useState('');
  const [typeAreaSqm, setTypeAreaSqm] = useState('30');
  const [typeAmenities, setTypeAmenities] = useState('');
  const [typeCheckinPolicy, setTypeCheckinPolicy] = useState('Nhận phòng từ 14:00, trả phòng trước 12:00.');
  const [typeCancelPolicy, setTypeCancelPolicy] = useState('Hủy miễn phí trước 48 giờ; hoàn 50% từ 24-48 giờ.');
  const [savingType, setSavingType] = useState(false);

  // Image Upload / Swap state
  const [imgTypeId, setImgTypeId] = useState(1);
  const [imgRoomId, setImgRoomId] = useState('');
  const [imgUrl, setImgUrl] = useState('');
  const [imgBase64, setImgBase64] = useState('');
  const [imgAltText, setImgAltText] = useState('');
  const [imgIsIllustrative, setImgIsIllustrative] = useState(true);
  const [imgIsPrimary, setImgIsPrimary] = useState(true);
  const [savingImage, setSavingImage] = useState(false);
  const [imageToDelete, setImageToDelete] = useState<RoomImageItem | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [roomsRes, typesRes] = await Promise.all([
        adminService.listRooms(),
        roomService.listRoomTypes()
      ]);
      setRooms(roomsRes);
      setRoomTypes(typesRes.roomTypes);
      if (typesRes.roomTypes.length > 0 && imgTypeId === 1) {
        setImgTypeId(typesRes.roomTypes[0].id);
      }
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải danh sách phòng và hình ảnh.'));
    } finally {
      setLoading(false);
    }
  }, [imgTypeId]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const filteredRooms = useMemo(() => {
    const term = roomSearch.trim().toLowerCase();
    if (!term) return rooms;
    return rooms.filter(
      (r) =>
        r.roomCode.toLowerCase().includes(term) ||
        r.roomType.name.toLowerCase().includes(term)
    );
  }, [rooms, roomSearch]);

  const openCreateRoom = () => {
    setEditingRoom(null);
    setRoomCode('');
    setRoomTypeId(roomTypes[0]?.id ?? 1);
    setFloor(1);
    setCustomPrice('');
    setRoomStatus('ACTIVE');
    setRoomNotes('');
    setRoomModalOpen(true);
  };

  const openEditRoom = (room: AdminRoomItem) => {
    setEditingRoom(room);
    setRoomCode(room.roomCode);
    setRoomTypeId(room.roomTypeId);
    setFloor(room.floor);
    setCustomPrice(room.customPrice ? String(Number(room.customPrice)) : '');
    setRoomStatus(room.status);
    setRoomNotes(room.notes ?? '');
    setRoomModalOpen(true);
  };

  const handleQuickToggleMaintenance = async (room: AdminRoomItem) => {
    const nextStatus: RoomStatus = room.status === 'MAINTENANCE' ? 'ACTIVE' : 'MAINTENANCE';
    try {
      await adminService.updateRoom(room.id, { status: nextStatus });
      setFeedback(
        nextStatus === 'MAINTENANCE'
          ? `Đã đưa phòng ${room.roomCode} vào trạng thái Bảo trì.`
          : `Đã kích hoạt lại phòng ${room.roomCode} (Sẵn sàng).`
      );
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể thay đổi trạng thái phòng.'));
    }
  };

  const handleSaveRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingRoom(true);
    setError('');
    try {
      const payload = {
        roomCode: roomCode.trim().toUpperCase(),
        roomTypeId,
        floor,
        customPrice: customPrice.trim() ? Number(customPrice) : null,
        status: roomStatus,
        notes: roomNotes.trim() || null
      };
      if (editingRoom) {
        await adminService.updateRoom(editingRoom.id, payload);
        setFeedback(`Đã cập nhật phòng ${payload.roomCode}.`);
      } else {
        await adminService.createRoom(payload);
        setFeedback(`Đã thêm phòng mới ${payload.roomCode}.`);
      }
      setRoomModalOpen(false);
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể lưu thông tin phòng.'));
    } finally {
      setSavingRoom(false);
    }
  };

  const handleDiscontinue = async () => {
    if (!discontinueTarget) return;
    setDiscontinuing(true);
    try {
      await adminService.discontinueRoom(discontinueTarget.id);
      setFeedback(`Đã chuyển phòng ${discontinueTarget.roomCode} sang trạng thái Ngừng khai thác.`);
      setDiscontinueTarget(null);
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể ngừng khai thác phòng.'));
      setDiscontinueTarget(null);
    } finally {
      setDiscontinuing(false);
    }
  };

  const openCreateRoomType = () => {
    setEditingType(null);
    setTypeName('');
    setTypeSlug('');
    setTypeDescription('');
    setTypeBasePrice('1800000');
    setTypeTaxRate('10');
    setTypeServiceRate('5');
    setTypeMaxAdults('2');
    setTypeMaxChildren('1');
    setTypeMaxGuests('2');
    setTypeBedCount('1');
    setTypeBedDesc('1 Giường King');
    setTypeAreaSqm('32');
    setTypeAmenities('Wi-Fi tốc độ cao, Smart TV, Điều hòa');
    setTypeModalOpen(true);
  };

  const openEditRoomType = (rt: RoomTypeInfo) => {
    setEditingType(rt);
    setTypeName(rt.name);
    setTypeSlug(rt.slug);
    setTypeDescription(rt.description);
    setTypeBasePrice(String(rt.basePrice ?? 0));
    setTypeTaxRate(String(rt.taxRate));
    setTypeServiceRate(String(rt.serviceFeeRate));
    setTypeMaxAdults(String(rt.maxAdults));
    setTypeMaxChildren(String(rt.maxChildren));
    setTypeMaxGuests(String(rt.maxGuests));
    setTypeBedCount(String(rt.bedCount));
    setTypeBedDesc(rt.bedDescription);
    setTypeAreaSqm(String(rt.areaSqm));
    setTypeAmenities(rt.amenities.join(', '));
    setTypeCheckinPolicy(rt.checkinPolicy);
    setTypeCancelPolicy(rt.cancellationPolicy);
    setTypeModalOpen(true);
  };

  const handleSaveRoomType = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingType(true);
    setError('');
    try {
      const amenitiesArr = typeAmenities
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const commonPayload = {
        name: typeName.trim(),
        description: typeDescription.trim(),
        basePrice: Number(typeBasePrice),
        taxRate: Number(typeTaxRate),
        serviceFeeRate: Number(typeServiceRate),
        maxAdults: Number(typeMaxAdults),
        maxChildren: Number(typeMaxChildren),
        maxGuests: Number(typeMaxGuests),
        bedCount: Number(typeBedCount),
        bedDescription: typeBedDesc.trim(),
        areaSqm: Number(typeAreaSqm),
        amenities: amenitiesArr.length > 0 ? amenitiesArr : ['Wi-Fi tốc độ cao'],
        checkinPolicy: typeCheckinPolicy.trim(),
        cancellationPolicy: typeCancelPolicy.trim()
      };

      if (editingType) {
        await adminService.updateRoomType(editingType.id, commonPayload);
        setFeedback(`Đã cập nhật thông tin & biểu giá hạng phòng ${commonPayload.name}.`);
      } else {
        await adminService.createRoomType({
          ...commonPayload,
          slug:
            typeSlug.trim().toLowerCase() ||
            typeName
              .trim()
              .toLowerCase()
              .replace(/[^a-z0-9]+/g, '-')
        });
        setFeedback(`Đã thêm hạng phòng mới ${commonPayload.name}.`);
      }
      setTypeModalOpen(false);
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể lưu thông tin hạng phòng.'));
    } finally {
      setSavingType(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImgBase64(reader.result);
        setImgUrl('');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddImage = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSavingImage(true);
    try {
      await adminService.addRoomImage({
        roomTypeId: imgTypeId,
        roomId: imgRoomId ? Number(imgRoomId) : null,
        imageUrl: imgUrl.trim() || undefined,
        imageBase64: imgBase64 || undefined,
        isIllustrative: imgIsIllustrative,
        isPrimary: imgIsPrimary,
        altText: imgAltText.trim() || undefined
      });
      setFeedback('Đã lưu hình ảnh phòng thành công.');
      setImgUrl('');
      setImgBase64('');
      setImgAltText('');
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể tải lên hình ảnh phòng.'));
    } finally {
      setSavingImage(false);
    }
  };

  const handleMarkPrimary = async (image: RoomImageItem) => {
    try {
      await adminService.updateRoomImage(image.id, { isPrimary: true });
      setFeedback('Đã đặt ảnh đại diện mới.');
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể cập nhật ảnh đại diện.'));
    }
  };

  const handleDeleteImage = async () => {
    if (!imageToDelete) return;
    try {
      await adminService.deleteRoomImage(imageToDelete.id);
      setFeedback('Đã xóa hình ảnh phòng.');
      setImageToDelete(null);
      await loadData();
    } catch (err) {
      setError(extractApiErrorMessage(err, 'Không thể xóa hình ảnh.'));
      setImageToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-gold-dark">
            Cấu hình phòng, sức chứa &amp; Ảnh minh họa
          </span>
          <h1 className="mt-1 text-2xl font-bold text-brown sm:text-3xl">
            Quản Lý Phòng &amp; Loại Phòng
          </h1>
        </div>

        <div className="flex flex-wrap gap-2">
          {(
            [
              ['ROOMS', `Phòng vật lý (${rooms.length})`],
              ['TYPES', `Loại phòng (${roomTypes.length})`],
              ['IMAGES', 'Ảnh minh họa / Ảnh thật']
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                tab === key
                  ? 'bg-brown text-cream'
                  : 'border border-brown/20 bg-white text-brown hover:bg-beige'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
          {feedback}
        </div>
      )}
      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {loading ? (
        <LoadingState message="Đang tải dữ liệu phòng và hình ảnh..." />
      ) : tab === 'ROOMS' ? (
        <Card className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative min-w-[220px] flex-1 max-w-sm">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-brown-muted" />
              <input
                type="text"
                value={roomSearch}
                onChange={(e) => setRoomSearch(e.target.value)}
                placeholder="Tìm mã phòng (P101) hoặc hạng phòng..."
                className="w-full rounded-lg border border-brown/20 bg-white py-2 pl-9 pr-3 text-sm"
              />
            </div>
            <Button variant="primary" size="sm" onClick={openCreateRoom}>
              <Plus className="h-4 w-4" />
              Thêm phòng mới
            </Button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-brown/15 text-xs uppercase text-brown-muted">
                  <th className="py-2.5 pr-4">Mã phòng</th>
                  <th className="py-2.5 pr-4">Loại phòng</th>
                  <th className="py-2.5 pr-4">Tầng</th>
                  <th className="py-2.5 pr-4">Sức chứa</th>
                  <th className="py-2.5 pr-4">Giá áp dụng</th>
                  <th className="py-2.5 pr-4">Trạng thái</th>
                  <th className="py-2.5 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-brown/10">
                {filteredRooms.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-4 font-bold text-brown">{r.roomCode}</td>
                    <td className="py-2.5 pr-4">{r.roomType.name}</td>
                    <td className="py-2.5 pr-4">Tầng {r.floor}</td>
                    <td className="py-2.5 pr-4 text-xs text-brown-muted">
                      {r.roomType.maxGuests} khách
                    </td>
                    <td className="py-2.5 pr-4 font-medium">
                      {formatVnd(r.customPrice ?? r.roomType.basePrice)}
                      {r.customPrice && (
                        <span className="ml-1 text-[10px] text-gold-dark">(Riêng)</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4">
                      <RoomStatusBadge status={r.status} />
                    </td>
                    <td className="py-2.5 text-right">
                      <div className="inline-flex flex-wrap justify-end gap-1.5">
                        <Button variant="outline" size="sm" onClick={() => openEditRoom(r)}>
                          Sửa
                        </Button>
                        {r.status !== 'DISCONTINUED' && (
                          <>
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => void handleQuickToggleMaintenance(r)}
                            >
                              <Wrench className="h-3.5 w-3.5" />
                              {r.status === 'MAINTENANCE' ? 'Mở lại' : 'Bảo trì'}
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => setDiscontinueTarget(r)}
                            >
                              Ngừng
                            </Button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : tab === 'TYPES' ? (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button variant="primary" size="sm" onClick={openCreateRoomType}>
              <Plus className="h-4 w-4" />
              Thêm loại phòng mới
            </Button>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {roomTypes.map((rt) => (
              <Card key={rt.id} className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-brown">{rt.name}</h2>
                    <p className="text-xs text-brown-muted">
                      {rt.areaSqm} m² • {rt.bedDescription} • Tối đa {rt.maxGuests} khách (
                      {rt.maxAdults} NL, {rt.maxChildren} TE)
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => openEditRoomType(rt)}>
                    Sửa đầy đủ
                  </Button>
                </div>
                <p className="text-sm text-ink/85">{rt.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {rt.amenities.map((am) => (
                    <span
                      key={am}
                      className="rounded bg-beige px-2 py-0.5 text-[11px] text-brown"
                    >
                      {am}
                    </span>
                  ))}
                </div>
                <div className="rounded-lg bg-cream p-3 text-xs text-brown">
                  Giá cơ bản: <strong>{formatVnd(rt.basePrice)}</strong> • Thuế VAT:{' '}
                  <strong>{rt.taxRate}%</strong> • Phí dịch vụ: <strong>{rt.serviceFeeRate}%</strong>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <IllustrativeNotice />

          <Card>
            <div className="flex items-center gap-2 text-brown">
              <ImagePlus className="h-5 w-5 text-gold-dark" />
              <h2 className="text-lg font-bold">
                Tải lên / Thay thế hình ảnh minh họa bằng ảnh phòng thực tế
              </h2>
            </div>
            <p className="mt-1 text-xs text-brown-muted">
              Bạn có thể tải ảnh từ máy (JPG/PNG/WebP tối đa 5MB) hoặc dán URL ảnh. Bỏ chọn mục &ldquo;Đây là ảnh minh họa&rdquo; khi thay bằng ảnh chụp thực tế.
            </p>

            <form onSubmit={(e) => void handleAddImage(e)} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-brown">Hạng phòng áp dụng</label>
                <select
                  value={imgTypeId}
                  onChange={(e) => setImgTypeId(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                >
                  {roomTypes.map((rt) => (
                    <option key={rt.id} value={rt.id}>
                      {rt.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brown">
                  Phòng cụ thể (tùy chọn — để trống để áp dụng cho cả hạng phòng)
                </label>
                <select
                  value={imgRoomId}
                  onChange={(e) => setImgRoomId(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="">Toàn bộ hạng phòng</option>
                  {rooms.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.roomCode} ({r.roomType.name})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brown">Chọn tệp ảnh từ máy</label>
                <label className="mt-1 flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-brown/30 bg-cream px-3 py-2 text-xs font-medium text-brown hover:bg-beige">
                  <Upload className="h-4 w-4 text-gold-dark" />
                  <span>{imgBase64 ? 'Đã chọn tệp ảnh (sẵn sàng tải lên)' : 'Chọn file JPG / PNG / WebP'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brown">Hoặc dán URL ảnh</label>
                <input
                  type="url"
                  value={imgUrl}
                  onChange={(e) => {
                    setImgUrl(e.target.value);
                    if (e.target.value) setImgBase64('');
                  }}
                  placeholder="https://..."
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown">Mô tả ảnh (Alt text)</label>
                <input
                  type="text"
                  value={imgAltText}
                  onChange={(e) => setImgAltText(e.target.value)}
                  placeholder="VD: Ảnh thực tế phòng Deluxe P301"
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>

              <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
                <label className="flex items-center gap-2 text-xs font-medium text-brown">
                  <input
                    type="checkbox"
                    checked={imgIsIllustrative}
                    onChange={(e) => setImgIsIllustrative(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Đây là ảnh minh họa (bỏ tích nếu là ảnh chụp thực tế)
                </label>
                <label className="flex items-center gap-2 text-xs font-medium text-brown">
                  <input
                    type="checkbox"
                    checked={imgIsPrimary}
                    onChange={(e) => setImgIsPrimary(e.target.checked)}
                    className="h-4 w-4"
                  />
                  Đặt làm ảnh đại diện chính
                </label>
                <Button
                  type="submit"
                  variant="primary"
                  size="sm"
                  disabled={savingImage || (!imgUrl && !imgBase64)}
                >
                  {savingImage ? 'Đang lưu ảnh...' : 'Lưu hình ảnh'}
                </Button>
              </div>
            </form>
          </Card>

          <div className="space-y-4">
            {roomTypes.map((rt) => (
              <Card key={rt.id}>
                <h3 className="text-base font-bold text-brown">
                  Bộ ảnh hạng {rt.name} ({rt.images?.length ?? 0} ảnh)
                </h3>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-4">
                  {(rt.images ?? []).map((img) => (
                    <div
                      key={img.id}
                      className="overflow-hidden rounded-xl border border-brown/15 bg-cream"
                    >
                      <div className="relative h-36 bg-beige">
                        <img
                          src={resolveImageUrl(img.imageUrl)}
                          alt={img.altText || rt.name}
                          className="h-full w-full object-cover"
                        />
                        <span className="absolute left-2 top-2 rounded bg-brown/85 px-2 py-0.5 text-[10px] font-semibold text-cream">
                          {img.isIllustrative ? 'Minh họa' : 'Ảnh thực tế'}
                        </span>
                        {img.isPrimary && (
                          <span className="absolute right-2 top-2 rounded bg-gold px-2 py-0.5 text-[10px] font-bold text-brown">
                            Chính
                          </span>
                        )}
                      </div>
                      <div className="flex items-center justify-between gap-2 p-2.5 text-xs">
                        {!img.isPrimary ? (
                          <button
                            type="button"
                            onClick={() => void handleMarkPrimary(img)}
                            className="inline-flex items-center gap-1 font-medium text-brown hover:text-gold-dark"
                          >
                            <Star className="h-3.5 w-3.5" />
                            Đặt chính
                          </button>
                        ) : (
                          <span className="text-[11px] text-brown-muted">Đang dùng</span>
                        )}
                        <button
                          type="button"
                          onClick={() => setImageToDelete(img)}
                          className="inline-flex items-center gap-1 font-medium text-red-700 hover:underline"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Xóa
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Room Create/Edit Modal */}
      {roomModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleSaveRoom(e)}
            className="w-full max-w-md space-y-4 rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-brown">
              {editingRoom ? `Cập nhật phòng ${editingRoom.roomCode}` : 'Thêm phòng vật lý mới'}
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brown">Mã phòng</label>
                <input
                  type="text"
                  required
                  value={roomCode}
                  onChange={(e) => setRoomCode(e.target.value)}
                  placeholder="VD: P311"
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Tầng</label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  required
                  value={floor}
                  onChange={(e) => setFloor(Number(e.target.value))}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Hạng phòng</label>
              <select
                value={roomTypeId}
                onChange={(e) => setRoomTypeId(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              >
                {roomTypes.map((rt) => (
                  <option key={rt.id} value={rt.id}>
                    {rt.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-brown">
                  Giá riêng (VND, trống = theo hạng)
                </label>
                <input
                  type="number"
                  min={0}
                  step={50000}
                  value={customPrice}
                  onChange={(e) => setCustomPrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Trạng thái</label>
                <select
                  value={roomStatus}
                  onChange={(e) => setRoomStatus(e.target.value as RoomStatus)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                >
                  <option value="ACTIVE">Sẵn sàng (ACTIVE)</option>
                  <option value="MAINTENANCE">Bảo trì (MAINTENANCE)</option>
                  <option value="DISCONTINUED">Ngừng (DISCONTINUED)</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-brown">Ghi chú</label>
              <input
                type="text"
                value={roomNotes}
                onChange={(e) => setRoomNotes(e.target.value)}
                className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" size="sm" onClick={() => setRoomModalOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={savingRoom}>
                {savingRoom ? 'Đang lưu...' : 'Lưu phòng'}
              </Button>
            </div>
          </form>
        </div>
      )}

      {/* Full RoomType Create/Edit Modal */}
      {typeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={(e) => void handleSaveRoomType(e)}
            className="max-h-[90vh] w-full max-w-2xl space-y-3 overflow-y-auto rounded-2xl border border-brown/15 bg-cream p-6 shadow-xl"
          >
            <h3 className="font-serif text-lg font-bold text-brown">
              {editingType ? `Chỉnh sửa loại phòng ${editingType.name}` : 'Thêm loại phòng mới'}
            </h3>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-semibold text-brown">Tên loại phòng</label>
                <input
                  type="text"
                  required
                  value={typeName}
                  onChange={(e) => setTypeName(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              {!editingType && (
                <div>
                  <label className="block text-xs font-semibold text-brown">Slug định danh</label>
                  <input
                    type="text"
                    required
                    value={typeSlug}
                    onChange={(e) => setTypeSlug(e.target.value)}
                    placeholder="vd: executive-suite"
                    className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                  />
                </div>
              )}
              <div>
                <label className="block text-xs font-semibold text-brown">Giá cơ bản / đêm (VND)</label>
                <input
                  type="number"
                  required
                  min={100000}
                  step={50000}
                  value={typeBasePrice}
                  onChange={(e) => setTypeBasePrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Diện tích (m²)</label>
                <input
                  type="number"
                  required
                  min={10}
                  value={typeAreaSqm}
                  onChange={(e) => setTypeAreaSqm(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Thuế VAT (%)</label>
                <input
                  type="number"
                  required
                  min={0}
                  max={50}
                  step={0.5}
                  value={typeTaxRate}
                  onChange={(e) => setTypeTaxRate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Phí dịch vụ (%)</label>
                <input
                  type="number"
                  required
                  min={0}
                  max={50}
                  step={0.5}
                  value={typeServiceRate}
                  onChange={(e) => setTypeServiceRate(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Người lớn tối đa</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={10}
                  value={typeMaxAdults}
                  onChange={(e) => setTypeMaxAdults(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Trẻ em tối đa</label>
                <input
                  type="number"
                  required
                  min={0}
                  max={10}
                  value={typeMaxChildren}
                  onChange={(e) => setTypeMaxChildren(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Tổng khách tối đa</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={12}
                  value={typeMaxGuests}
                  onChange={(e) => setTypeMaxGuests(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-brown">Số giường</label>
                <input
                  type="number"
                  required
                  min={1}
                  max={6}
                  value={typeBedCount}
                  onChange={(e) => setTypeBedCount(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown">Mô tả giường</label>
                <input
                  type="text"
                  required
                  value={typeBedDesc}
                  onChange={(e) => setTypeBedDesc(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown">
                  Tiện nghi (phân cách bằng dấu phẩy)
                </label>
                <input
                  type="text"
                  required
                  value={typeAmenities}
                  onChange={(e) => setTypeAmenities(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-brown">Mô tả chi tiết</label>
                <textarea
                  rows={2}
                  required
                  minLength={5}
                  value={typeDescription}
                  onChange={(e) => setTypeDescription(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-brown/20 bg-white px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="outline" size="sm" onClick={() => setTypeModalOpen(false)}>
                Hủy
              </Button>
              <Button type="submit" variant="primary" size="sm" disabled={savingType}>
                {savingType ? 'Đang lưu...' : 'Lưu loại phòng'}
              </Button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(discontinueTarget)}
        title={`Ngừng khai thác phòng ${discontinueTarget?.roomCode ?? ''}`}
        description="Hệ thống chỉ chuyển trạng thái sang DISCONTINUED (soft-disable) để bảo toàn toàn bộ lịch sử đặt phòng và hóa đơn cũ."
        confirmLabel="Xác nhận ngừng khai thác"
        isSubmitting={discontinuing}
        onConfirm={() => handleDiscontinue()}
        onCancel={() => setDiscontinueTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(imageToDelete)}
        title="Xác nhận xóa hình ảnh"
        description="Bạn có chắc chắn muốn xóa hình ảnh này khỏi hệ thống?"
        confirmLabel="Xóa ảnh"
        onConfirm={() => handleDeleteImage()}
        onCancel={() => setImageToDelete(null)}
      />
    </div>
  );
}
