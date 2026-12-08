'use client';

import { Avatar } from '../../brand/Avatar';
import { LEADERS, USER } from './preview-data';
import { CARD_CLIP_CLASS, SCROLL_CLASS } from './preview-classes';
import styles from './preview.module.css';

/** Preview "City Leaderboard" screen, with the demo user's row highlighted. */
export function LeaderboardPreview() {
  return (
    <div className={SCROLL_CLASS}>
      <h3 className={styles.pageTitle}>City Leaderboard</h3>
      <div className={CARD_CLIP_CLASS}>
        <div className={styles.leaderHead}>
          <div>RANK</div>
          <div>CITIZEN</div>
          <div className={styles.alignRight}>SCORE</div>
        </div>
        {LEADERS.map((leader) => {
          const isYou = leader.name === USER.name;
          return (
            <div key={leader.rank} className={`${styles.leaderRow} ${isYou ? styles.leaderRowYou : ''}`}>
              <div className={`${styles.leaderRank} ${leader.rank <= 3 ? styles.leaderRankTop : ''}`}>
                #{leader.rank}
              </div>
              <div className={styles.leaderCitizen}>
                <Avatar seed={leader.name} size={32} className={styles.leaderAvatar} />
                <div className={styles.leaderName}>
                  {leader.name} {isYou && '(You)'}
                </div>
              </div>
              <div className={styles.leaderScore}>{leader.score}</div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
