from collections.abc import AsyncIterator


def byte_stream(total_bytes: int, chunk_size: int) -> AsyncIterator[bytes]:
    async def generator() -> AsyncIterator[bytes]:
        chunk = b"0" * chunk_size
        sent = 0
        while sent < total_bytes:
            remaining = total_bytes - sent
            current_chunk = chunk if remaining >= chunk_size else b"0" * remaining
            sent += len(current_chunk)
            yield current_chunk

    return generator()
