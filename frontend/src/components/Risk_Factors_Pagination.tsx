import { Pagination as BsPagination } from 'react-bootstrap';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export const Pagination = ({ currentPage, totalPages, onPageChange }: PaginationProps) => {
  if (totalPages <= 1) return null;
  const from = Math.max(1, currentPage - 1);
  const to = Math.min(totalPages, currentPage + 1);
  const items = [];
  for (let n = from; n <= to; n++) {
    items.push(
      <BsPagination.Item key={n} active={n === currentPage} onClick={() => onPageChange(n)}>
        {n}
      </BsPagination.Item>
    );
  }
  return (
    <BsPagination className="justify-content-center mt-3">
      <BsPagination.First onClick={() => onPageChange(1)} disabled={currentPage === 1} />
      <BsPagination.Prev onClick={() => onPageChange(currentPage - 1)} disabled={currentPage === 1} />
      {items}
      <BsPagination.Next onClick={() => onPageChange(currentPage + 1)} disabled={currentPage === totalPages} />
      <BsPagination.Last onClick={() => onPageChange(totalPages)} disabled={currentPage === totalPages} />
    </BsPagination>
  );
};