import { Link } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col justify-center px-4 py-20 text-center">
      <Card>
        <p className="font-serif text-5xl font-bold text-gold-dark">404</p>
        <h1 className="mt-3 text-2xl font-bold">Không tìm thấy trang</h1>
        <p className="mt-2 text-sm text-brown-muted">
          Đường dẫn bạn truy cập không tồn tại hoặc đã được thay đổi.
        </p>
        <div className="mt-6 flex justify-center">
          <Link to="/">
            <Button variant="primary">Quay về Trang chủ</Button>
          </Link>
        </div>
      </Card>
    </div>
  );
}
