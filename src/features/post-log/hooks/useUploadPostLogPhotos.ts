import { useMutation, useQueryClient } from "@tanstack/react-query";
import exifr from "exifr";
import { getPhotoUploadUrls, uploadPhotoToS3, registerPhotoMetadata } from "@/features/post-log/api/postLogApi";
import { track } from "@/lib/amplitude";

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

async function compressToWebP(file: File): Promise<File> {
    return new Promise((resolve) => {
        const img = new Image();
        const objectUrl = URL.createObjectURL(file);
        img.onload = () => {
            URL.revokeObjectURL(objectUrl);
            const canvas = document.createElement("canvas");
            canvas.width = img.naturalWidth;
            canvas.height = img.naturalHeight;
            canvas.getContext("2d")!.drawImage(img, 0, 0);
            canvas.toBlob(
                (blob) => resolve(blob ? new File([blob], file.name.replace(/\.[^.]+$/, ".webp"), { type: "image/webp" }) : file),
                "image/webp",
                0.85
            );
        };
        img.onerror = () => { URL.revokeObjectURL(objectUrl); resolve(file); };
        img.src = objectUrl;
    });
}

export function useUploadPostLogPhotos(meetingId: number) {
    const queryClient = useQueryClient();

    return useMutation({
        mutationFn: async (files: File[]) => {
            // 1. EXIF 추출 + 압축 병렬 처리
            const [capturedAts, compressedFiles] = await Promise.all([
                Promise.all(
                    files.map(async (file) => {
                        const exif = await exifr.parse(file).catch(() => null);
                        return exif?.DateTimeOriginal?.toISOString() ?? new Date(file.lastModified).toISOString();
                    })
                ),
                Promise.all(
                    files.map((file) => file.size > MAX_FILE_SIZE ? compressToWebP(file) : file)
                ),
            ]);

            // 2. 압축된 파일 기준으로 업로드 URL 요청
            const { uploads } = await getPhotoUploadUrls(
                meetingId,
                compressedFiles.map((file, i) => ({
                    clientPhotoId: `photo-${i + 1}`,
                    contentType: file.type,
                    fileSize: file.size,
                }))
            );

            // 3. S3 업로드
            await Promise.all(
                uploads.map((upload, i) =>
                    uploadPhotoToS3(upload.uploadUrl, compressedFiles[i], upload.requiredHeaders)
                )
            );

            return registerPhotoMetadata(
                meetingId,
                uploads.map((upload, i) => ({
                    objectKey: upload.objectKey,
                    capturedAt: capturedAts[i],
                }))
            );
        },
        onSuccess: (data) => {
            track("Photo Uploaded", {
                meeting_id: String(meetingId),
                photo_id: data.photos.map((p) => String(p.photoId)).join(","),
            });
            queryClient.invalidateQueries({ queryKey: ["postLogPhotoList", meetingId] });
        },
    });
}
