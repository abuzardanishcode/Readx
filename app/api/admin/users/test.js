/**
 * Event Image Cleanup Pro - Admin Script with Chunked Processing
 * Version: 3.3.0
 */

(function($) {
    'use strict';

    const eic = {
        /**
         * Log message to console
         */
        log: function(message, type) {
            type = type || 'info';
            const logEl = $('#eic-log');
            const timestamp = new Date().toLocaleTimeString();
            const className = 'eic-log-' + type;
            logEl.append('<div class="' + className + '">[' + timestamp + '] ' + message + '</div>');
            logEl.scrollTop(logEl[0].scrollHeight);
        },

        /**
         * Update progress bar
         */
        updateProgress: function(percent, text) {
            text = text || percent + '%';
            $('#eic-progress-fill').css('width', percent + '%').text(text);
        },

        /**
         * Update statistics display
         */
        updateStats: function() {
            $.post(eicData.ajax_url, {
                action: 'eic_get_stats',
                nonce: eicData.nonce
            }, function(response) {
                if (response.success) {
                    $('#stat-total').text(response.data.total.toLocaleString() || 0);
                    $('#stat-filtered').text(response.data.filtered.toLocaleString() || 0);
                    $('#stat-orphaned').text(response.data.orphaned.toLocaleString() || 0);
                    $('#stat-protected').text(response.data.protected.toLocaleString() || 0);
                    $('#stat-used').text(response.data.used.toLocaleString() || 0);
                    $('#stat-unused').text(response.data.unused.toLocaleString() || 0);
                    $('#stat-reviewed').text(response.data.reviewed.toLocaleString() || 0);
                }
            });
        },

        /**
         * Generic AJAX wrapper
         */
        ajax: function(action, data, callback) {
            $.post(eicData.ajax_url, $.extend({
                action: 'eic_' + action,
                nonce: eicData.nonce
            }, data), callback);
        },

        /**
         * Process operation in chunks
         */
        processChunked: function(action, onProgress, onComplete) {
            let chunk = 0;

            const processNextChunk = function() {
                eic.ajax(action, { chunk: chunk }, function(response) {
                    if (response.success) {
                        if (response.data.completed) {
                            // All chunks processed
                            onComplete(response.data);
                        } else {
                            // Update progress and continue
                            onProgress(response.data);
                            chunk = response.data.next_chunk;

                            // Process next chunk immediately
                            setTimeout(processNextChunk, 100);
                        }
                    } else {
                        eic.log('❌ Error: ' + response.data, 'error');
                        onComplete(null);
                    }
                });
            };

            processNextChunk();
        }
    };

    /**
     * Initialize when document is ready
     */
    $(document).ready(function() {

        // Protect ACF Button Handler
        $('#btn-protect').click(function() {
            const btn = $(this);
            btn.prop('disabled', true).html('<span class="eic-spinner"></span>Protecting...');
            eic.log('🔒 Starting ACF Options protection scan...', 'info');
            $('#step-1').addClass('active');

            eic.ajax('protect_acf', {}, function(response) {
                if (response.success) {
                    eic.log('✅ Protected ' + response.data.count.toLocaleString() + ' images from ACF Options', 'success');
                    eic.log('   These images will NEVER be deleted', 'info');
                    eic.updateStats();
                    $('#step-1').removeClass('active').addClass('completed');
                } else {
                    eic.log('❌ Error: ' + response.data, 'error');
                    $('#step-1').removeClass('active');
                }
                btn.prop('disabled', false).text('1. Protect ACF Options');
            });
        });

        // Scan Button Handler (Chunked)
        $('#btn-scan').click(function() {
            const btn = $(this);
            btn.prop('disabled', true).html('<span class="eic-spinner"></span>Scanning...');
            eic.log('🔍 Starting chunked scan of uploads folder...', 'info');
            eic.log('🎯 Filter: Only "' + eicData.filename_filter + '*" files', 'warning');
            $('#eic-progress').removeClass('eic-hidden');
            $('#step-2').addClass('active');

            eic.processChunked('scan',
                // Progress callback
                function(data) {
                    eic.updateProgress(data.progress, data.progress + '% (' + data.processed + '/' + data.total + ')');
                    eic.log('   Processing... ' + data.processed + '/' + data.total + ' files', 'info');
                },
                // Complete callback
                function(data) {
                    if (data) {
                        eic.updateProgress(100, '100%');
                        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                        eic.log('📊 SCAN RESULTS (Physical Files):', 'success');
                        eic.log('   Total files found: ' + data.total_files.toLocaleString(), 'info');
                        eic.log('   ✅ Files in database: ' + data.files_in_db.toLocaleString(), 'success');
                        eic.log('   🗂️  Orphaned files (no DB record): ' + data.files_not_in_db.toLocaleString(), 'warning');
                        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                        if (data.has_orphaned) {
                            eic.log('   ⚠️  Found orphaned files! View them in Step 6', 'warning');
                        }
                        eic.log('   Only files with "' + eicData.filename_filter + '*" were scanned', 'info');
                        eic.updateStats();
                        $('#step-2').removeClass('active').addClass('completed');
                    } else {
                        $('#step-2').removeClass('active');
                    }
                    btn.prop('disabled', false).text('2. Scan Upload Folder');
                }
            );
        });

        // Analyze Button Handler (Chunked)
        $('#btn-analyze').click(function() {
            const btn = $(this);
            btn.prop('disabled', true).html('<span class="eic-spinner"></span>Analyzing...');
            eic.log('🔬 Starting chunked analysis of image usage...', 'info');
            eic.log('   Checking: Featured images, post content, ACF fields, meta data', 'info');
            $('#eic-progress').removeClass('eic-hidden');
            $('#step-3').addClass('active');

            eic.processChunked('analyze',
                // Progress callback
                function(data) {
                    eic.updateProgress(data.progress, data.progress + '% (' + data.processed + '/' + data.total + ')');
                    eic.log('   Analyzing... ' + data.processed + '/' + data.total + ' images', 'info');
                },
                // Complete callback
                function(data) {
                    if (data) {
                        eic.updateProgress(100, '100%');
                        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                        eic.log('📊 ANALYSIS COMPLETE:', 'success');
                        eic.log('   ✅ Used images (safe): ' + data.used.toLocaleString(), 'success');
                        eic.log('   🗑️  Unused images found: ' + data.unused.toLocaleString(), 'warning');
                        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                        if (data.unused > 0) {
                            eic.log('   Next: Review and mark images for deletion', 'info');
                        }
                        eic.updateStats();
                        $('#step-3').removeClass('active').addClass('completed');
                    } else {
                        $('#step-3').removeClass('active');
                    }
                    btn.prop('disabled', false).text('3. Analyze Usage');
                }
            );
        });

        // Review All Button Handler
        $('#btn-review').click(function() {
            if (!confirm('⚠️ Mark all unused "' + eicData.filename_filter + '*" images for deletion?\n\nThey will be deleted in the next step.')) {
                return;
            }

            const btn = $(this);
            btn.prop('disabled', true).html('<span class="eic-spinner"></span>Reviewing...');
            eic.log('📝 Marking unused images as reviewed...', 'info');
            $('#step-4').addClass('active');

            eic.ajax('review_all', {}, function(response) {
                if (response.success) {
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                    eic.log('✅ Marked ' + response.data.count.toLocaleString() + ' images as reviewed', 'success');
                    eic.log('   These images are ready for cleanup', 'warning');
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                    eic.log('   ⚠️  IMPORTANT: This is your last chance to stop!', 'warning');
                    eic.log('   Next step will DELETE these images', 'error');
                    eic.updateStats();
                    $('#step-4').removeClass('active').addClass('completed');
                } else {
                    eic.log('❌ Error: ' + response.data, 'error');
                    $('#step-4').removeClass('active');
                }
                btn.prop('disabled', false).text('4. Review & Mark');
            });
        });

        // Cleanup Button Handler
        $('#btn-cleanup').click(function() {
            const moveFiles = $('#move-files').is(':checked');
            const moveText = moveFiles ? 'MOVE files to archive' : 'keep files (DB only)';

            if (!confirm('⚠️ FINAL WARNING!\n\nThis will:\n- DELETE database records\n- ' + moveText.toUpperCase() + '\n\nContinue?')) {
                return;
            }

            const confirmText = prompt('Type DELETE to confirm (all caps):');
            if (confirmText !== 'DELETE') {
                eic.log('❌ Cleanup cancelled by user', 'warning');
                return;
            }

            const btn = $(this);
            btn.prop('disabled', true).html('<span class="eic-spinner"></span>Cleaning up...');
            eic.log('🗑️  Starting cleanup process...', 'warning');
            eic.log('   Mode: ' + moveText, 'info');
            $('#eic-progress').removeClass('eic-hidden');
            $('#step-5').addClass('active');

            eic.ajax('cleanup', { move_files: moveFiles }, function(response) {
                if (response.success) {
                    eic.updateProgress(100, '100%');
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'success');
                    eic.log('✅ CLEANUP COMPLETE!', 'success');
                    eic.log('   Database records deleted: ' + response.data.deleted.toLocaleString(), 'success');

                    if (moveFiles) {
                        eic.log('   Files moved to archive: ' + response.data.moved.toLocaleString(), 'success');
                        if (response.data.failed > 0) {
                            eic.log('   Files failed to move: ' + response.data.failed.toLocaleString(), 'warning');
                        }
                        if (response.data.archive_path) {
                            eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                            eic.log('📁 Archive location:', 'info');
                            eic.log('   ' + response.data.archive_path, 'info');
                            eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                            eic.log('📋 Next steps:', 'info');
                            eic.log('   1. Test your website thoroughly', 'warning');
                            eic.log('   2. Check for any broken images', 'warning');
                            eic.log('   3. If everything works after a few days:', 'info');
                            eic.log('      Delete the archive folder manually', 'info');
                        }
                    }

                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'success');
                    eic.updateStats();
                    $('#step-5').removeClass('active').addClass('completed');
                } else {
                    eic.log('❌ Error: ' + response.data, 'error');
                    $('#step-5').removeClass('active');
                }
                btn.prop('disabled', false).text('5. Cleanup');
            });
        });

        // Test Image Button Handler
        $('#btn-test').click(function() {
            const imageId = $('#test-image-id').val();

            if (!imageId) {
                alert('Please enter an image ID');
                return;
            }

            eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
            eic.log('🧪 Testing image ID: ' + imageId, 'info');

            eic.ajax('test_image', { image_id: imageId }, function(response) {
                if (response.success) {
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                    eic.log('📸 Image Details:', 'info');
                    eic.log('   Title: ' + response.data.title, 'info');
                    eic.log('   Filename: ' + response.data.filename, 'info');
                    eic.log('   URL: ' + response.data.guid, 'info');
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');

                    if (response.data.matches_filter) {
                        eic.log('✅ MATCHES FILTER: "' + response.data.filter + '*"', 'success');
                        eic.log('   This image WILL be processed', 'success');
                    } else {
                        eic.log('❌ DOES NOT MATCH FILTER: "' + response.data.filter + '*"', 'warning');
                        eic.log('   This image will be SKIPPED (safe)', 'warning');
                    }

                    if (response.data.is_used) {
                        eic.log('✅ STATUS: USED (safe, will not be deleted)', 'success');
                    } else {
                        if (response.data.matches_filter) {
                            eic.log('🗑️  STATUS: UNUSED (would be deleted)', 'warning');
                        } else {
                            eic.log('✅ STATUS: SAFE (doesn\'t match filter)', 'success');
                        }
                    }

                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                } else {
                    eic.log('❌ Error: ' + response.data, 'error');
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
                }
            });
        });

        // View Orphaned Files Button Handler
        $('#btn-show-orphaned').click(function() {
            eic.log('🗂️  Loading orphaned files...', 'info');

            eic.ajax('get_orphaned_files', {}, function(response) {
                if (response.success) {
                    const count = response.data.count;
                    const files = response.data.files;

                    if (count === 0) {
                        eic.log('✅ No orphaned files found!', 'success');
                        return;
                    }

                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'warning');
                    eic.log('🗂️  Found ' + count.toLocaleString() + ' orphaned files', 'warning');
                    eic.log('   These files exist but have no database record', 'info');
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'warning');

                    $('#orphaned-section').removeClass('eic-hidden');

                    const listEl = $('#orphaned-list');
                    listEl.empty();

                    if (files.length === 0) {
                        listEl.append('<div>No orphaned files to display</div>');
                    } else {
                        files.forEach(function(file) {
                            listEl.append('<div>📄 ' + file.filename + ' (' + file.relative + ')</div>');
                        });

                        if (count > 20) {
                            listEl.append('<div><strong>... and ' + (count - 20) + ' more files</strong></div>');
                        }
                    }

                    eic.log('   Showing first ' + Math.min(count, 20) + ' files', 'info');

                    $('html, body').animate({
                        scrollTop: $('#orphaned-section').offset().top - 20
                    }, 500);
                } else {
                    eic.log('❌ Error: ' + response.data, 'error');
                }
            });
        });

        // Delete Orphaned Files Button Handler
        $('#btn-delete-orphaned').click(function() {
            const moveFiles = $('#move-orphaned-files').is(':checked');
            const action = moveFiles ? 'MOVE to archive' : 'PERMANENTLY DELETE';

            if (!confirm('⚠️ ' + action + ' all orphaned files?\n\nThis cannot be undone!')) {
                return;
            }

            const confirmText = prompt('Type DELETE to confirm:');
            if (confirmText !== 'DELETE') {
                eic.log('❌ Operation cancelled', 'warning');
                return;
            }

            const btn = $(this);
            btn.prop('disabled', true).html('<span class="eic-spinner"></span>Processing...');
            eic.log('🗑️  Deleting orphaned files...', 'warning');

            eic.ajax('delete_orphaned_files', { move_files: moveFiles }, function(response) {
                if (response.success) {
                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'success');
                    eic.log('✅ ORPHANED FILES CLEANED!', 'success');

                    if (moveFiles) {
                        eic.log('   Files moved to archive: ' + response.data.moved.toLocaleString(), 'success');
                        if (response.data.archive_path) {
                            eic.log('   📁 Archive: ' + response.data.archive_path, 'info');
                        }
                    } else {
                        eic.log('   Files deleted: ' + response.data.deleted.toLocaleString(), 'success');
                    }

                    if (response.data.failed > 0) {
                        eic.log('   ⚠️  Failed: ' + response.data.failed.toLocaleString(), 'warning');
                    }

                    eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'success');

                    $('#orphaned-section').addClass('eic-hidden');
                    eic.updateStats();
                    $('#step-6').removeClass('active').addClass('completed');
                } else {
                    eic.log('❌ Error: ' + response.data, 'error');
                }

                btn.prop('disabled', false).text('Delete Orphaned Files');
            });
        });

        // Initial stats load
        eic.updateStats();

        // Welcome message
        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
        eic.log('🎯 Event Image Cleanup Pro v3.3.0', 'success');
        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
        eic.log('ℹ️  Filter active: Only "' + eicData.filename_filter + '*" files', 'warning');
        eic.log('ℹ️  Uses CHUNKED processing - no timeouts!', 'success');
        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
        eic.log('📋 Follow the 6-step workflow above', 'info');
        eic.log('✅ Ready to start!', 'success');
        eic.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━', 'info');
    });

})(jQuery);