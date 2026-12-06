"""Glue for the expanded Trading Course Pro: new lessons (parts A to C), extensions of the original lessons and final order."""
import course_pro_more_a as part_a
import course_pro_more_b as part_b
import course_pro_more_c as part_c


def finalize(base, H):
    new = []

    def lesson(slug, group, title, goal, minutes, preview, body, quiz):
        new.append(dict(slug=slug, group=group, title=title, goal=goal, minutes=minutes, preview=preview, body=body, quiz=quiz))

    part_a.build(H, lesson)
    part_b.build(H, lesson)
    part_c.build(H, lesson)
    by = {L['slug']: L for L in base}
    for L in new:
        assert L['slug'] not in by, L['slug']
        by[L['slug']] = L
    for slug, extra in part_c.extensions(H).items():
        L = by[slug]
        if isinstance(extra, tuple):
            at, extra = extra
            i = L['body'].find(at)
        else:
            i = L['body'].rfind('<div class="cc-try">')
        L['body'] = L['body'][:i] + extra + L['body'][i:] if i != -1 else L['body'] + extra
    out = []
    for slug, group in part_c.ORDER:
        L = by.pop(slug)
        L['group'] = group
        out.append(L)
    assert not by, f'lessons missing from ORDER: {list(by)}'
    return out