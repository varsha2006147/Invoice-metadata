const API_BASE_URL = '/api'; // Configured in vite.config.js proxy

export const api = {
    async uploadFiles(files, onProgress) {
        const formData = new FormData();
        files.forEach(file => {
            formData.append('file', file);
        });

        return new Promise((resolve, reject) => {
            const xhr = new XMLHttpRequest();
            xhr.open('POST', `${API_BASE_URL}/upload`);

            if (onProgress) {
                xhr.upload.onprogress = (event) => {
                    if (event.lengthComputable) {
                        const percentComplete = (event.loaded / event.total) * 100;
                        onProgress(percentComplete);
                    }
                };
            }

            xhr.onload = () => {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        const response = JSON.parse(xhr.responseText);
                        resolve(response);
                    } catch (e) {
                        reject(new Error('Invalid JSON response'));
                    }
                } else {
                    // Try to extract error message from response
                    let errorMessage = `Upload failed with status ${xhr.status}`;
                    try {
                        const errorData = JSON.parse(xhr.responseText);
                        if (errorData.detail) {
                            errorMessage = errorData.detail;
                        } else if (errorData.message) {
                            errorMessage = errorData.message;
                        }
                    } catch (e) {
                        // Keep default error message
                    }
                    reject(new Error(errorMessage));
                }
            };

            xhr.onerror = () => reject(new Error('Network error during upload'));

            xhr.send(formData);
        });
    },

    async search(query, k = 5) {
        try {
            const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}&k=${k}`);
            if (!response.ok) {
                throw new Error(`Search failed with status ${response.status}`);
            }
            return await response.json();
        } catch (error) {
            console.error('Search error:', error);
            throw error;
        }
    }
};
