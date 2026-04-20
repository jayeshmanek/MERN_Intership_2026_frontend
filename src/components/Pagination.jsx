export default function Pagination({ page, totalPages, onPageChange }) {
  if (!totalPages || totalPages < 2) return null;
  return (
    <div className="pagination">
      <button disabled={page === 1} onClick={() => onPageChange(page - 1)}>Prev</button>
      <span>Page {page} / {totalPages}</span>
      <button disabled={page === totalPages} onClick={() => onPageChange(page + 1)}>Next</button>
    </div>
  );
}