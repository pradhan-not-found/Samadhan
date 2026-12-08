'use client';

import { Avatar } from '../../brand/Avatar';
import { USER } from './preview-data';
import { SCROLL_CLASS } from './preview-classes';
import styles from './preview.module.css';

/** Preview "My Profile" screen. */
export function ProfilePreview() {
  return (
    <div className={SCROLL_CLASS}>
      <h3 className={styles.pageTitle}>My Profile</h3>
      <div className={`${styles.card} ${styles.profileCard}`}>
        <Avatar seed={USER.name} size={120} className={styles.profileAvatar} />
        <div>
          <h4 className={styles.profileName}>{USER.name}</h4>
          <div className={styles.muted}>{USER.email}</div>
          <a href="/login" className={styles.profileEdit}>
            Edit Profile
          </a>
        </div>
      </div>
    </div>
  );
}
